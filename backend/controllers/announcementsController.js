import { z } from 'zod';
import { Announcement } from '../models/index.js';
import { body, publishUpdate } from './shared.js';

export const createAnnouncement = async (req, res) => {
  const input = body(z.object({
    title: z.string().trim().min(3).max(120),
    message: z.string().trim().min(3).max(1500),
    audience: z.enum(['all', 'students', 'staff']).default('all'),
    urgent: z.boolean().default(false)
  }).strict())(req.body);
  const announcement = await Announcement.create({ ...input, author: req.user._id });
  publishUpdate();
  res.status(201).json(announcement);
};
