import { Router } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { Transaction, CATEGORIES } from '../models/Transaction.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);

const row = z.object({
  date: z.string().date(),
  amountMinor: z.number().int().positive(),
  type: z.enum(['expense', 'income']),
  category: z.enum(CATEGORIES),
  note: z.string().max(140),
  selected: z.boolean().default(true),
});
const body = z.object({ rows: z.array(row).min(1).max(500) });

const amountKey = (t, date) => `${date}|${t.type}|${t.amountMinor}`;

// The counter lets two identical purchases on one day both import,
// while importing the same file again produces the same hashes.
function withHashes(rows) {
  const seen = new Map();
  return rows.map((r) => {
    const key = `${amountKey(r, r.date)}|${r.note.toLowerCase().replace(/\s+/g, ' ').trim()}`;
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    return { ...r, importHash: createHash('sha256').update(`${key}|${n}`).digest('hex') };
  });
}

router.post('/preview', async (req, res) => {
  const rows = withHashes(body.parse(req.body).rows);
  const [imported, manual] = await Promise.all([
    Transaction.find({ userId: req.userId, importHash: { $in: rows.map((r) => r.importHash) } }).select('importHash'),
    Transaction.find({ userId: req.userId, importHash: { $exists: false }, date: { $in: rows.map((r) => new Date(r.date)) } }),
  ]);
  const hashes = new Set(imported.map((t) => t.importHash));
  // Each manual entry can explain only one row in the file.
  const manualLeft = new Map();
  for (const t of manual) {
    const key = amountKey(t, t.date.toISOString().slice(0, 10));
    manualLeft.set(key, (manualLeft.get(key) ?? 0) + 1);
  }
  res.json({
    rows: rows.map(({ importHash, ...r }) => {
      let status = hashes.has(importHash) ? 'imported' : 'new';
      const key = amountKey(r, r.date);
      if (status === 'new' && manualLeft.get(key) > 0) {
        status = 'possible duplicate';
        manualLeft.set(key, manualLeft.get(key) - 1);
      }
      return { ...r, status, selected: status === 'new' };
    }),
  });
});

router.post('/', async (req, res) => {
  const ops = withHashes(body.parse(req.body).rows)
    .filter((r) => r.selected)
    .map(({ selected, ...doc }) => ({
      // Upsert makes a repeated request harmless.
      updateOne: {
        filter: { userId: req.userId, importHash: doc.importHash },
        update: { $setOnInsert: { ...doc, userId: req.userId } },
        upsert: true,
      },
    }));
  const result = ops.length ? await Transaction.bulkWrite(ops) : { upsertedCount: 0 };
  res.json({ imported: result.upsertedCount });
});

export default router;
