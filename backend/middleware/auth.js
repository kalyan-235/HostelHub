import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/config.js';
import { User } from '../models/index.js';

export async function authenticate(req, res, next) {
  if (
    req.path === '/health' ||
    req.path === '/auth/login' ||
    req.path === '/auth/register' ||
    req.path === '/auth/logout'
  ) {
    return next();
  }
  const token = req.cookies.hostelhub_token;
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: 'Your account is no longer available. Please sign in again.' });
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }
    next(error);
  }
}
