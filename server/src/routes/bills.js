import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { RecurringBill } from '../models/RecurringBill.js';
import { Transaction } from '../models/Transaction.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);

const body = z.object({
  name: z.string().trim().min(1).max(60),
  amountMinor: z.number().int().positive(),
  dueDay: z.number().int().min(1).max(31),
});

router.post('/', async (req, res) => {
  res.status(201).json(await RecurringBill.create({ ...body.parse(req.body), userId: req.userId }));
});

router.post('/:id/pay', async (req, res) => {
  const { date } = z.object({ date: z.string().date() }).parse(req.body);
  const month = date.slice(0, 7);
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  // Check and mark in one atomic step, so a double click cannot pay twice.
  const bill = await RecurringBill.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId, lastPaidMonth: { $ne: month } },
    { lastPaidMonth: month },
  );
  if (!bill) return res.status(409).json({ error: 'Bill not found or already paid' });
  try {
    await Transaction.create({ userId: req.userId, amountMinor: bill.amountMinor, category: 'bills', date, note: bill.name, billId: bill._id });
  } catch (err) {
    await RecurringBill.updateOne({ _id: bill._id }, { lastPaidMonth: bill.lastPaidMonth });
    throw err;
  }
  res.status(204).end();
});

router.delete('/:id', async (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) await RecurringBill.deleteOne({ _id: req.params.id, userId: req.userId });
  res.status(204).end();
});

export default router;
