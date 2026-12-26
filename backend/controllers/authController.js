import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { JWT_SECRET } from '../config/config.js';
import { User } from '../models/index.js';
import { body, publicUser } from './shared.js';

export const register = async (req, res) => {
  const input = body(z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(72),
    studentId: z.string().trim().max(30).optional().default('')
  }).strict())(req.body);
  if (Buffer.byteLength(input.password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Password must be at most 72 bytes.' });
  }
  const email = input.email.toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ message: 'An account with that email already exists.' });
  const user = await User.create({
    ...input,
    email,
    password: await bcrypt.hash(input.password, 12),
    role: 'student'
  });
  res.status(201).json({ user: publicUser(user) });
};

export const login = async (req, res) => {
  const input = body(z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).max(72)
  }).strict())(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  const token = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('hostelhub_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  res.json({ user: publicUser(user) });
};

export const logout = (req, res) => {
  res.clearCookie('hostelhub_token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
  res.status(204).end();
};

export const getCurrentUser = (req, res) => res.json({ user: publicUser(req.user) });
