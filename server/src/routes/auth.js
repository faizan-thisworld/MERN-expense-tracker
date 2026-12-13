import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { seedDemo } from '../lib/seedDemo.js';
import { z } from 'zod';
import { User } from '../models/User.js';
import { config } from '../config.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });

const credentials = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
});

const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: config.isProd };
const week = 7 * 24 * 60 * 60 * 1000;

function startSession(res, user, status = 200) {
  const token = jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieOptions, maxAge: week });
  res.status(status).json({ user: { id: user.id, email: user.email } });
}

router.post('/register', limiter, async (req, res) => {
  const { email, password } = credentials.parse(req.body);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash });
  startSession(res, user, 201);
});

router.post('/login', limiter, async (req, res) => {
  const { email, password } = credentials.parse(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' });
  startSession(res, user);
});

router.post('/demo', limiter, async (req, res) => {
  const { today } = z.object({ today: z.string().date() }).parse(req.body);
  const passwordHash = await bcrypt.hash(randomUUID(), 10);
  const user = await User.create({ email: `demo-${randomUUID()}@demo.local`, passwordHash, isDemo: true });
  await seedDemo(user, today);
  startSession(res, user, 201);
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', cookieOptions).status(204).end();
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: 'Not signed in' });
  res.json({ user: { id: user.id, email: user.email } });
});

export default router;
