'use client';
import { forwardRef } from 'react';
import { shift } from '@floating-ui/react';
import DatePicker from 'react-datepicker';
import { vi } from 'date-fns/locale';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarDays, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

const MonthButton = forwardRef<HTMLButtonElement, { value?: string; onClick?: () => void }>(
  function MonthButton({ value, onClick }, ref) {
    return (
      <button
        type="button"
        ref={ref}
        className="month-picker-button"
        onClick={onClick}
        aria-label="Chọn tháng thống kê"
      >
        <FontAwesomeIcon icon={faCalendarDays} />
        <span>{value || 'Chọn tháng'}</span>
      </button>
    );
  },
);
export default function MonthPicker({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (month: string) => void;
  compact?: boolean;
}) {
  const [year, month] = value.split('-').map(Number);
  return (
    <div className="header-month-picker">
      <DatePicker
        selected={value ? new Date(year, month - 1, 1) : null}
        onChange={(date: Date | null) => {
          if (date)
            onChange(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
        }}
        locale={vi}
        showMonthYearPicker
        showFullMonthYearPicker
        dateFormat={compact ? 'MM/yyyy' : "'Tháng' MM/yyyy"}
        customInput={<MonthButton />}
        popperPlacement="bottom"
        popperClassName="month-picker-popper"
        popperModifiers={[shift({ padding: 12, crossAxis: true })]}
        popperProps={{ strategy: 'fixed' }}
        previousYearAriaLabel="Năm trước"
        nextYearAriaLabel="Năm sau"
        previousYearButtonLabel="Năm trước"
        nextYearButtonLabel="Năm sau"
        renderCustomHeader={({ date, decreaseYear, increaseYear }) => (
          <div className="month-picker-year">
            <button type="button" aria-label="Năm trước" onClick={decreaseYear}>
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <strong>Năm {date.getFullYear()}</strong>
            <button type="button" aria-label="Năm sau" onClick={increaseYear}>
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
        )}
      />
    </div>
  );
}
