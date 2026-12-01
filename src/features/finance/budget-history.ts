import { budgetMonth, getBudgetPeriod, type FinanceData } from './model';

type BudgetHistoryEntry = FinanceData['budgets'][number] & {
  carryoverFrom?: string;
};

/** Carry-over is history of the opening balance, not a second budget deposit. */
export function getBudgetHistory(data: FinanceData, month: string, now = new Date()) {
  const entries: BudgetHistoryEntry[] = data.budgets
    .filter((entry) => budgetMonth(entry) === month)
    .map((entry) => ({ ...entry }));
  const start = new Date(`${month}-01T00:00:00+07:00`);
  if (start.getTime() <= now.getTime()) {
    const { opening } = getBudgetPeriod(data, month, now);
    if (opening.cash !== 0 || opening.bank !== 0) {
      const [year, number] = month.split('-').map(Number);
      const previous = new Date(Date.UTC(year, number - 2, 1)).toISOString().slice(0, 7);
      entries.push({
        id: `carryover:${month}`,
        userId: 'personal',
        recordedAt: start.toISOString(),
        cash: opening.cash,
        bank: opening.bank,
        carryoverFrom: previous,
      });
    }
  }
  return entries.sort(
    (a, b) =>
      b.recordedAt.localeCompare(a.recordedAt) ||
      Number(!!a.carryoverFrom) - Number(!!b.carryoverFrom),
  );
}
