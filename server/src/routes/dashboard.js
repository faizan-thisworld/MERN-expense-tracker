import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { RecurringBill } from '../models/RecurringBill.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { safeToSpend } from '../lib/safeToSpend.js';

const router = Router();
router.use(requireAuth);

const money = z.number().int().min(0);
const settings = z.object({ monthlyIncomeMinor: money, savingsGoalMinor: money });

router.put('/settings', async (req, res) => {
  await User.updateOne({ _id: req.userId }, settings.parse(req.body));
  res.status(204).end();
});

router.get('/dashboard', async (req, res) => {
  // The client sends its local date, so the server's timezone does not matter.
  const { today } = z.object({ today: z.string().date() }).parse(req.query);
  const month = today.slice(0, 7);
  const start = new Date(`${month}-01`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);

  const [user, bills, rows] = await Promise.all([
    User.findById(req.userId),
    RecurringBill.find({ userId: req.userId }).sort({ dueDay: 1 }),
    Transaction.aggregate([
      // aggregate() does not cast types, so convert the id by hand.
      { $match: { userId: new mongoose.Types.ObjectId(req.userId), date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amountMinor' },
          today: { $sum: { $cond: [{ $and: [{ $eq: ['$date', new Date(today)] }, { $not: ['$billId'] }] }, '$amountMinor', 0] } },
        },
      },
    ]),
  ]);

  const expenses = rows.filter((r) => r._id.type === 'expense');
  // Salary entries are already covered by monthlyIncome, so do not count them twice.
  const extra = rows.filter((r) => r._id.type === 'income' && r._id.category !== 'salary');
  const sum = (list, key = 'total') => list.reduce((n, r) => n + r[key], 0);
  const unpaid = bills.filter((b) => b.lastPaidMonth !== month);

  const upcomingBills = unpaid.reduce((n, b) => n + b.amountMinor, 0);

  res.json({
    ...safeToSpend({
      today,
      income: user.monthlyIncomeMinor + sum(extra),
      savingsGoal: user.savingsGoalMinor,
      spent: sum(expenses),
      spentToday: sum(expenses, 'today'),
      upcomingBills,
    }),
    upcomingBills,
    settings: { monthlyIncomeMinor: user.monthlyIncomeMinor, savingsGoalMinor: user.savingsGoalMinor },
    bills: bills.map((b) => ({ ...b.toObject(), paid: b.lastPaidMonth === month })),
    categories: expenses.map((r) => ({ name: r._id.category, total: r.total })).sort((a, b) => b.total - a.total),
  });
});

export default router;
