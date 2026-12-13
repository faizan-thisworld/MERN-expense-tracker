import mongoose from 'mongoose';

export const CATEGORIES = ['food', 'transport', 'bills', 'shopping', 'health', 'fun', 'salary', 'other'];

const schema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amountMinor: { type: Number, required: true, min: 1, validate: Number.isInteger },
    type: { type: String, enum: ['expense', 'income'], default: 'expense' },
    category: { type: String, enum: CATEGORIES, required: true },
    date: { type: Date, required: true },
    note: { type: String, trim: true, maxlength: 140, default: '' },
    billId: { type: mongoose.Schema.Types.ObjectId, ref: 'RecurringBill' }, // set when paying a bill
    importHash: String, // set for CSV imports
  },
  { timestamps: true },
);

schema.index({ userId: 1, date: -1 });
schema.index({ userId: 1, importHash: 1 }, { unique: true, partialFilterExpression: { importHash: { $exists: true } } });

export const Transaction = mongoose.model('Transaction', schema);
