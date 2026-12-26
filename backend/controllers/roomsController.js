import { z } from 'zod';
import mongoose from 'mongoose';
import { Room, User } from '../models/index.js';
import { objectId, body, publishUpdate } from './shared.js';

class AssignmentError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const availableBed = { $lt: [{ $size: { $ifNull: ['$residents', []] } }, '$capacity'] };

async function lockStudent(studentId, session) {
  const student = await User.findOneAndUpdate(
    { _id: studentId, role: 'student' },
    { $inc: { roomAssignmentVersion: 1 } },
    { returnDocument: 'after', session }
  );
  if (!student) throw new AssignmentError(404, 'Student not found.');
  return student;
}

async function assignmentResponse(res, operation, status = 200) {
  try {
    const room = await mongoose.connection.transaction(operation);
    publishUpdate();
    return res.status(status).json(room);
  } catch (error) {
    if (error instanceof AssignmentError) return res.status(error.status).json({ message: error.message });
    throw error;
  }
}

export const getRooms = async (req, res) => {
  const filter = req.user.role === 'student' ? { residents: req.user._id } : {};
  const rooms = await Room.find(filter).populate('residents', 'name studentId').sort({ block: 1, number: 1 }).lean();
  res.json(rooms.map((room) => ({ ...room, residents: room.residents || [] })));
};

export const createRoom = async (req, res) => {
  const input = body(z.object({
    number: z.string().trim().min(1).max(20),
    block: z.string().trim().min(1).max(40),
    floor: z.coerce.number().int().min(0).max(100).default(0),
    capacity: z.coerce.number().int().min(1).max(12)
  }).strict())(req.body);
  const room = await Room.create(input);
  publishUpdate();
  res.status(201).json(room);
};

export const allocateRoom = async (req, res) => {
  const input = body(z.object({ studentId: objectId }).strict())(req.body);
  return assignmentResponse(res, async (session) => {
    const student = await lockStudent(input.studentId, session);
    if (await Room.exists({ residents: student._id }).session(session)) {
      throw new AssignmentError(409, 'This student already has a room assignment.');
    }
    const candidates = await Room.find({ $expr: availableBed })
      .sort({ block: 1, number: 1 }).select('_id').session(session).lean();
    for (const candidate of candidates) {
      const room = await Room.findOneAndUpdate(
        { _id: candidate._id, $expr: availableBed },
        { $addToSet: { residents: student._id } },
        { returnDocument: 'after', session }
      );
      if (room) return room.populate({ path: 'residents', select: 'name studentId', options: { session } });
    }
    throw new AssignmentError(409, 'There are no available beds. Add capacity before allocating another student.');
  }, 201);
};

export const assignRoom = async (req, res) => {
  const roomId = objectId.parse(req.params.id);
  const input = body(z.object({ studentId: objectId }).strict())(req.body);
  return assignmentResponse(res, async (session) => {
    const student = await lockStudent(input.studentId, session);
    if (await Room.exists({ residents: student._id, _id: { $ne: roomId } }).session(session)) {
      throw new AssignmentError(409, 'This student already has a room assignment.');
    }
    const room = await Room.findOneAndUpdate(
      { _id: roomId, $or: [{ $expr: availableBed }, { residents: student._id }] },
      { $addToSet: { residents: student._id } },
      { returnDocument: 'after', session }
    );
    if (!room) throw new AssignmentError(409, 'Room is full or does not exist.');
    return room.populate({ path: 'residents', select: 'name studentId', options: { session } });
  });
};

export const transferRoom = async (req, res) => {
  const sourceId = objectId.parse(req.params.id);
  const input = body(z.object({ studentId: objectId, destinationRoomId: objectId }).strict())(req.body);
  if (sourceId.toLowerCase() === input.destinationRoomId.toLowerCase()) {
    return res.status(400).json({ message: 'Choose a different destination room.' });
  }
  return assignmentResponse(res, async (session) => {
    const student = await lockStudent(input.studentId, session);
    const source = await Room.findOneAndUpdate(
      { _id: sourceId, residents: student._id },
      { $pull: { residents: student._id } },
      { returnDocument: 'after', session }
    );
    if (!source) throw new AssignmentError(409, 'The student is no longer assigned to this room.');
    const destination = await Room.findOneAndUpdate(
      { _id: input.destinationRoomId, $expr: availableBed },
      { $addToSet: { residents: student._id } },
      { returnDocument: 'after', session }
    );
    if (!destination) throw new AssignmentError(409, 'Destination room is full or does not exist.');
    return destination.populate({ path: 'residents', select: 'name studentId', options: { session } });
  });
};
