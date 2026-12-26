import { z } from 'zod';
import { Attendance, User } from '../models/index.js';
import { objectId, body, publishUpdate } from './shared.js';

export const markAttendance = async (req, res) => {
  const input = body(z.object({
    studentId: objectId,
    date: z.coerce.date(),
    status: z.enum(['present', 'absent', 'late']),
    note: z.string().trim().max(200).optional().default('')
  }).strict())(req.body);
  const student = await User.exists({ _id: input.studentId, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  const date = new Date(input.date);
  date.setHours(0, 0, 0, 0);
  const record = await Attendance.findOneAndUpdate(
    { student: input.studentId, date },
    { $set: { status: input.status, note: input.note, markedBy: req.user._id } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  publishUpdate();
  res.status(200).json(record);
};
