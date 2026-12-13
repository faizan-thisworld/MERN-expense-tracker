import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Transaction, CATEGORIES } from '../models/Transaction.js';
import { RecurringBill } from '../models/RecurringBill.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);

const body = z.object({
  amountMinor: z.number().int().positive(),
  type: z.enum(['expense', 'income']),
  category: z.enum(CATEGORIES),
  date: z.string().date(),
  note: z.string().trim().max(140).default(''),
});

const paging = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// Every query includes userId, so users can only touch their own rows.
function ownFilter(req) {
  if (!mongoose.isValidObjectId(req.params.id)) throw Object.assign(new Error('Not found'), { status: 404 });
  return { _id: req.params.id, userId: req.userId };
}

router.get('/', async (req, res) => {
  const { page, limit } = paging.parse(req.query);
  const filter = { userId: req.userId };
  const [items, total] = await Promise.all([
    Transaction.find(filter).sort({ date: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(filter),
  ]);
  res.json({ items, page, pages: Math.ceil(total / limit) || 1 });
});

router.post('/', async (req, res) => {
  const item = await Transaction.create({ ...body.parse(req.body), userId: req.userId });
  res.status(201).json(item);
});

router.patch('/:id', async (req, res) => {
  // Full form is sent on edit, so validate the whole body.
  const item = await Transaction.findOneAndUpdate(ownFilter(req), body.parse(req.body), { new: true, runValidators: true });
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

router.delete('/:id', async (req, res) => {
  const item = await Transaction.findOneAndDelete(ownFilter(req));
  if (!item) return res.status(404).json({ error: 'Not found' });
  if (item.billId) {
    // Removing a payment makes the bill due again.
    await RecurringBill.updateOne(
      { _id: item.billId, userId: req.userId, lastPaidMonth: item.date.toISOString().slice(0, 7) },
      { lastPaidMonth: '' },
    );
  }
  res.status(204).end();
});

export default router;
