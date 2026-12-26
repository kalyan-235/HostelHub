import { z } from 'zod';
import { Fee, User } from '../models/index.js';
import { objectId, body, publishUpdate } from './shared.js';

export const createFee = async (req, res) => {
  const input = body(z.object({
    studentId: objectId,
    description: z.string().trim().min(2).max(120),
    amount: z.coerce.number().positive().max(10000000),
    dueDate: z.coerce.date()
  }).strict())(req.body);
  const student = await User.exists({ _id: input.studentId, role: 'student' });
  if (!student) return res.status(404).json({ message: 'Student not found.' });
  const fee = await Fee.create({ student: input.studentId, ...input });
  publishUpdate();
  res.status(201).json(fee);
};

export const updateFeeStatus = async (req, res) => {
  const feeId = objectId.parse(req.params.id);
  const input = body(z.object({ status: z.enum(['pending', 'paid', 'overdue']) }).strict())(req.body);
  const fee = await Fee.findByIdAndUpdate(
    feeId,
    { $set: { status: input.status, paidAt: input.status === 'paid' ? new Date() : null } },
    { new: true, runValidators: true }
  );
  if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
  publishUpdate();
  res.json(fee);
};
