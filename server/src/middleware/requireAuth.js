import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function requireAuth(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, config.jwtSecret).sub;
    next();
  } catch {
    res.status(401).json({ error: 'Not signed in' });
  }
}
