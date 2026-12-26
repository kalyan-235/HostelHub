import { z } from 'zod';
import { MenuItem } from '../models/index.js';
import { body, publishUpdate } from './shared.js';

export const updateMenu = async (req, res) => {
  const input = body(z.object({
    date: z.coerce.date(),
    meal: z.enum(['breakfast', 'lunch', 'snacks', 'dinner']),
    items: z.array(z.string().trim().min(1).max(80)).min(1).max(12),
    note: z.string().trim().max(250).optional().default('')
  }).strict())(req.body);
  const date = new Date(input.date);
  date.setHours(0, 0, 0, 0);
  const item = await MenuItem.findOneAndUpdate(
    { date, meal: input.meal },
    { $set: { ...input, date } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  publishUpdate();
  res.status(200).json(item);
};
