// Pure function: no database or clock, so it is easy to test. `today` is YYYY-MM-DD.
export function safeToSpend({ today, income, savingsGoal, spent, spentToday, upcomingBills }) {
  const [year, month, day] = today.split('-').map(Number);
  const daysLeft = new Date(Date.UTC(year, month, 0)).getUTCDate() - day + 1;
  // Add back today's spending so the daily allowance is fixed at the start of the day.
  const available = income - savingsGoal - upcomingBills - spent + spentToday;
  const dailyAllowance = Math.floor(available / daysLeft);
  return { daysLeft, dailyAllowance, safeToday: dailyAllowance - spentToday };
}
