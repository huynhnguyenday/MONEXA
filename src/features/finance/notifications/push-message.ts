import { dateKey } from '../model';
import type { PushMessage } from './push-sender';

type DebtDetails = { title: string; sourceName?: string; amount: number; dueDate: string };

/** One summary per due date; deduplicate sources by immutable ID. */
export function groupedDebtPushMessage(
  debts: readonly (DebtDetails & { debtSourceId?: string })[],
  tag: string,
  test = false,
  now = new Date(),
): PushMessage {
  return {
    title: test ? 'MONEXA · Thông báo thử' : 'MONEXA · Nhắc hạn công nợ',
    body: debtsByDueDate(debts)
      .map((group) => {
        const sources = new Map<string, string>();
        for (const debt of group) {
          const name = debt.sourceName?.trim() || debt.title;
          sources.set(debt.debtSourceId ?? name, name);
        }
        return debtMessageBody(
          {
            title: '',
            sourceName: [...sources.values()].join(', '),
            amount: group.reduce((total, debt) => total + debt.amount, 0),
            dueDate: group[0].dueDate,
          },
          now,
          'Tổng số tiền',
        );
      })
      .join('\n'),
    tag,
  };
}

export function debtsByDueDate<T extends { dueDate: string | null }>(debts: readonly T[]): T[][] {
  const dates = new Map<string, T[]>();
  for (const debt of debts) {
    if (!debt.dueDate) continue;
    const group = dates.get(debt.dueDate) ?? [];
    group.push(debt);
    dates.set(debt.dueDate, group);
  }
  return [...dates.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, group]) => group);
}
export function debtPushMessage(
  debt: DebtDetails,
  tag: string,
  test = false,
  now = new Date(),
): PushMessage {
  return {
    title: test ? 'MONEXA · Thông báo thử' : 'MONEXA · Nhắc hạn công nợ',
    body: debtMessageBody(debt, now, 'Số tiền'),
    tag,
  };
}

function debtMessageBody(debt: DebtDetails, now: Date, amountLabel: string): string {
  const days = Math.round((Date.parse(debt.dueDate) - Date.parse(dateKey(now))) / 86400000);
  const deadline =
    days === 0
      ? 'đến hạn trong hôm nay'
      : days > 0
        ? `đến hạn trong ${days} ngày nữa`
        : `đã quá hạn ${-days} ngày`;
  return `Thanh toán cho ${debt.sourceName?.trim() || debt.title} ${deadline}. ${amountLabel} ${new Intl.NumberFormat('vi-VN').format(debt.amount)} đồng.`;
}
