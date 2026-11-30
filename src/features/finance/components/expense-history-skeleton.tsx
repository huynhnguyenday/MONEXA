'use client';
import { LoadingSkeleton as Skeleton } from './loading-skeleton';
import { useSkeletonDayGroups } from '../hooks/use-skeleton-day-groups';

export default function ExpenseHistorySkeleton() {
  const { ref, count } = useSkeletonDayGroups();
  return (
    <div className="expense-table-scroll-shell" aria-hidden="true">
      <div className="expense-table-viewport" ref={ref}>
        <div className="expense-day-list">
          {Array.from({ length: count }, (_, day) => (
            <section className="expense-day-group" key={day} data-skeleton-day>
              <h3 className="expense-day-heading">
                <Skeleton className="skeleton-day-label" />
              </h3>
              <div className="expense-day-card">
                <table className="expense-table">
                  <colgroup>
                    <col className="title-column" />
                    <col className="amount-column" />
                    <col className="action-column" />
                  </colgroup>
                  {[0, 1].map((row) => (
                    <tbody key={row}>
                      <tr className="expense-summary-row">
                        <td className="expense-title-cell">
                          <Skeleton className="skeleton-expense-title" />
                        </td>
                        <td className="expense-amount-td">
                          <Skeleton className="skeleton-expense-amount" />
                        </td>
                        <td className="expense-actions-td">
                          <div className="table-actions">
                            <Skeleton className="skeleton-row-action" />
                            <Skeleton className="skeleton-row-action" />
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  ))}
                </table>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
