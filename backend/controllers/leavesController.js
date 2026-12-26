import { z } from 'zod';
import { LeaveRequest } from '../models/index.js';
import { objectId, body, publishUpdate } from './shared.js';

export const createLeave = async (req, res) => {
  const input = body(z.object({
    destination: z.string().trim().min(2).max(120),
    reason: z.string().trim().min(5).max(500),
    startDate: z.coerce.date(),
    endDate: z.coerce.date()
  }).strict().refine((value) => value.endDate >= value.startDate, { message: 'Return date must not be before departure.' }))(req.body);
  const request = await LeaveRequest.create({ ...input, student: req.user._id });
  publishUpdate();
  res.status(201).json(request);
};

export const reviewLeave = async (req, res) => {
  const requestId = objectId.parse(req.params.id);
  const input = body(z.object({
    status: z.enum(['approved', 'rejected']),
    reviewNote: z.string().trim().max(300).optional().default('')
  }).strict())(req.body);
  const request = await LeaveRequest.findOneAndUpdate(
    { _id: requestId, status: 'pending' },
    { $set: { ...input, reviewer: req.user._id } },
    { new: true, runValidators: true }
  ).populate('student', 'name studentId');
  if (!request) return res.status(404).json({ message: 'Pending leave request not found.' });
  publishUpdate();
  res.json(request);
};
