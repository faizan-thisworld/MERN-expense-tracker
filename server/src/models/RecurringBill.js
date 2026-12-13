import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  amountMinor: { type: Number, required: true, min: 1, validate: Number.isInteger },
  dueDay: { type: Number, required: true, min: 1, max: 31 },
  lastPaidMonth: { type: String, default: '' }, // YYYY-MM
});

export const RecurringBill = mongoose.model('RecurringBill', schema);
