import mongoose from 'mongoose';

const money = { type: Number, default: 0, min: 0, validate: Number.isInteger };

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    monthlyIncomeMinor: money,
    savingsGoalMinor: money,
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
