import { z } from 'zod';
import { Ticket, User } from '../models/index.js';
import { objectId, body, publishUpdate } from './shared.js';

export const createTicket = async (req, res) => {
  const input = body(z.object({
    title: z.string().trim().min(3).max(120),
    category: z.enum(['plumbing', 'electrical', 'cleaning', 'furniture', 'other']),
    description: z.string().trim().min(5).max(1000),
    priority: z.enum(['low', 'normal', 'urgent']).default('normal')
  }).strict())(req.body);
  const ticket = await Ticket.create({ ...input, student: req.user._id });
  publishUpdate();
  res.status(201).json(ticket);
};

export const updateTicket = async (req, res) => {
  const ticketId = objectId.parse(req.params.id);
  const input = body(z.object({
    status: z.enum(['open', 'in_progress', 'resolved']).optional(),
    assignee: objectId.nullable().optional()
  }).strict().refine((value) => Object.keys(value).length > 0))(req.body);
  if (input.assignee && !['admin', 'warden'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only wardens and administrators can assign repair staff.' });
  }
  if (input.assignee) {
    const staff = await User.exists({ _id: input.assignee, role: 'staff' });
    if (!staff) return res.status(400).json({ message: 'Select a valid staff member.' });
  }
  const ticket = await Ticket.findByIdAndUpdate(ticketId, { $set: input }, { new: true, runValidators: true })
    .populate('student', 'name studentId').populate('assignee', 'name');
  if (!ticket) return res.status(404).json({ message: 'Maintenance request not found.' });
  publishUpdate();
  res.json(ticket);
};
