'use client';
import { LoadingSkeleton as Skeleton } from './loading-skeleton';
import { useSkeletonDayGroups } from '../hooks/use-skeleton-day-groups';
import '../forms/income-history.css';

export default function IncomeHistorySkeleton() {
  const { ref, count } = useSkeletonDayGroups();
  return (
    <div className="income-history" aria-hidden="true">
      <div className="income-history-rows" ref={ref}>
        {Array.from({ length: count }, (_, day) => (
          <section className="income-history-day-group" key={day} data-skeleton-day>
            <h3 className="income-history-day">
              <Skeleton className="skeleton-day-label" />
            </h3>
            <div className="income-history-day-card">
              {[0, 1].map((row) => (
                <article className="income-history-row" key={row}>
                  <div className="income-history-summary">
                    <span className="income-history-title">
                      <Skeleton className="skeleton-record-title" />
                    </span>
                    <Skeleton className="skeleton-record-amount" />
                    <Skeleton className="skeleton-record-detail" />
                  </div>
                  <div className="income-history-actions">
                    <Skeleton className="skeleton-row-action" />
                    <Skeleton className="skeleton-row-action" />
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
