'use client';
import {
  ChartSkeleton,
  LoadingSkeleton as Skeleton,
  MonthPickerSkeleton,
} from '../components/loading-skeleton';
import { useWorkspaceCarousel } from '../hooks/use-workspace-carousel';
import WorkspaceTabs from '../layout/workspace-tabs';
import '../layout/workspace-carousel.css';
import './category-panel.css';

export default function CategorySkeleton({ sources = false }: { sources?: boolean }) {
  const carousel = useWorkspaceCarousel({ count: 3 });
  const label = sources ? 'nguồn công nợ' : 'danh mục';
  const chartGroups = [
    ['month', 'year'],
    ['trend', 'reserved'],
  ];
  return (
    <section
      className={`category-workspace workspace-swipe finance-skeleton category-skeleton${sources ? '' : ' expense-category-workspace'}`}
      aria-label={`Đang tải ${label}`}
      aria-busy="true"
    >
      <span className="sr-only" role="status">
        Đang tải dữ liệu {label}…
      </span>
      <WorkspaceTabs
        kind={sources ? 'debt-sources' : 'categories'}
        active={carousel.active}
        onSelect={carousel.select}
      />
      <div
        className="category-screen workspace-carousel"
        ref={carousel.ref}
        data-active-panel={carousel.active}
        onTouchStart={carousel.onTouchStart}
        onTouchMove={carousel.onTouchMove}
        onTouchEnd={carousel.onTouchEnd}
        onTouchCancel={carousel.onTouchCancel}
        onClickCapture={carousel.onClickCapture}
        onKeyDown={carousel.onKeyDown}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {chartGroups.map((periods, index) => (
          <div
            className="category-chart-page workspace-carousel-screen"
            key={index}
            style={carousel.paneStyle(index)}
            inert={carousel.mobile && carousel.active !== index}
          >
            {periods.map((period) => (
              <article
                className={`card category-chart-panel${period === 'month' ? ' category-monthly-chart' : ''}`}
                key={period}
              >
                <div className="category-chart-toolbar">
                  <h2 className="skeleton-title-shell">
                    <Skeleton />
                  </h2>
                  <MonthPickerSkeleton />
                </div>
                <div className="category-chart">
                  <ChartSkeleton
                    kind={period === (sources ? 'reserved' : 'trend') ? 'doughnut' : 'bar'}
                  />
                </div>
              </article>
            ))}
          </div>
        ))}
        <div
          className="category-management workspace-carousel-screen"
          style={carousel.paneStyle(2)}
          inert={carousel.mobile && carousel.active !== 2}
        >
          <article
            className={`card category-list-panel${sources ? ' debt-source-list-panel' : ''}`}
            aria-hidden="true"
          >
            <div className="category-toolbar">
              <h2 className="skeleton-title-shell">
                <Skeleton />
              </h2>
              <div className="search-box category-search-box">
                <Skeleton />
              </div>
              <Skeleton className="skeleton-action skeleton-add-action" />
            </div>
            <div className="category-grid-viewport">
              <div className="category-grid">
                {Array.from({ length: 4 }, (_, index) => (
                  <article className="category-tile" key={index}>
                    <Skeleton className="category-symbol" />
                    <div className="category-tile-info">
                      <Skeleton />
                      <Skeleton className="skeleton-detail" />
                    </div>
                    <div className="table-actions category-tile-actions">
                      <Skeleton className="skeleton-icon" />
                      <Skeleton className="skeleton-icon" />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
