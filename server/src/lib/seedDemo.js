import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { RecurringBill } from '../models/RecurringBill.js';

// Each visitor gets a private account; old demo data is cleared on the way in.
export async function seedDemo(user, today) {
  const old = await User.find({ isDemo: true, createdAt: { $lt: new Date(Date.now() - 86_400_000) } }).distinct('_id');
  await Promise.all([Transaction, RecurringBill].map((M) => M.deleteMany({ userId: { $in: old } })));
  await User.deleteMany({ _id: { $in: old } });

  const userId = user._id;
  const month = today.slice(0, 7);
  await user.updateOne({ monthlyIncomeMinor: 6_000_000, savingsGoalMinor: 1_000_000 });
  await RecurringBill.create([
    { userId, name: 'Rent', amountMinor: 1_800_000, dueDay: 5 },
    { userId, name: 'Broadband', amountMinor: 99_900, dueDay: 20 },
  ]);
  const samples = [['food', 'Groceries', 184_000], ['transport', 'Metro card', 50_000], ['fun', 'Cinema', 64_000], ['shopping', 'Shoes', 249_900], ['food', 'Lunch', 26_000]];
  const day = Number(today.slice(8));
  await Transaction.insertMany(
    samples.map(([category, note, amountMinor], i) => ({
      userId, category, note, amountMinor,
      date: `${month}-${String(Math.max(1, day - i * 2)).padStart(2, '0')}`,
    })),
  );
}
