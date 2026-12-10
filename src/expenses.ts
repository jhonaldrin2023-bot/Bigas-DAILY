import { addDays, today } from './dates';
import { Expense } from './types';

export const CATEGORIES: Record<string, string> = {
  Seeds: '#78A66A', Fertilizers: '#D9AC45', Pesticides: '#806044', Labor: '#285943',
  Equipment: '#9C7B57', Transportation: '#B98A1E', Irrigation: '#5C8FA8', Other: '#9AA79F',
};
export const PERIODS = ['Today', 'This week', 'This month', 'All'];

export function inPeriod(e: Expense, period: string) {
  const t = today();
  if (period === 'Today') return e.date === t;
  if (period === 'This week') return e.date > addDays(t, -7) && e.date <= t;
  if (period === 'This month') return e.date.slice(0, 7) === t.slice(0, 7);
  return true;
}
export const total = (list: Expense[]) => list.reduce((s, e) => s + e.amount, 0);
export const peso = (n: number) => '₱' + Math.round(n).toLocaleString();

export function lastMonths(n: number) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('en-US', { month: 'short' }) };
  });
}
