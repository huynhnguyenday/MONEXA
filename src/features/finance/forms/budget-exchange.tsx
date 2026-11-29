'use client';
import Toast from '@/components/toast';
import { useId, useRef, useState } from 'react';
import { useVisibleScrollbar } from '../hooks/use-visible-scrollbar';
import { VisibleScrollbar } from '../components/visible-scrollbar';
import { FontAwesomeIcon as Icon } from '@fortawesome/react-fontawesome';
import {
  faRightLeft,
  faMoneyBillWave,
  faBuildingColumns,
  faClock,
} from '@fortawesome/free-solid-svg-icons';
import PendingLabel from '@/components/pending-label';
import { calculateAccounts, dateKey, money, PERSONAL_USER_ID } from '../model';
import type { FormProps } from './types';
import './budget-exchange.css';
const labels = { cash: 'Tiền mặt', bank: 'Chuyển khoản' };
export function BudgetExchange({ data, save, busy, done }: FormProps) {
  const instanceId = useId();
  const [tab, setTab] = useState<'convert' | 'history'>('convert');
  const historyRef = useRef<HTMLDivElement>(null);
  const scrollbar = useVisibleScrollbar(historyRef, tab === 'history', 40, 10);
  const [from, setFrom] = useState<'cash' | 'bank'>('cash');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const accounts = calculateAccounts(data);
  const to = from === 'cash' ? 'bank' : 'cash';
  const entries = [...data.budgetExchanges].sort(
    (a, b) => b.occurredAt.localeCompare(a.occurredAt) || b.id.localeCompare(a.id),
  );
  const dayGroups = new Map<string, typeof entries>();
  for (const entry of entries) {
    const day = dateKey(entry.occurredAt);
    const group = dayGroups.get(day);
    if (group) group.push(entry);
    else dayGroups.set(day, [entry]);
  }
  return (
    <div className="budget-exchange">
      <div className="exchange-tabs" role="tablist" aria-label="Trao đổi ngân sách">
        <button
          type="button"
          role="tab"
          id={`${instanceId}-convert-tab`}
          aria-controls={`${instanceId}-convert`}
          aria-selected={tab === 'convert'}
          className={tab === 'convert' ? 'active' : ''}
          onClick={() => setTab('convert')}
        >
          <Icon icon={faRightLeft} aria-hidden="true" /> Chuyển đổi
        </button>
        <button
          type="button"
          role="tab"
          id={`${instanceId}-history-tab`}
          aria-controls={`${instanceId}-history`}
          aria-selected={tab === 'history'}
          className={tab === 'history' ? 'active' : ''}
          onClick={() => setTab('history')}
        >
          <Icon icon={faClock} aria-hidden="true" /> Lịch sử
        </button>
      </div>
      {tab === 'convert' ? (
        <form
          id={`${instanceId}-convert`}
          role="tabpanel"
          aria-labelledby={`${instanceId}-convert-tab`}
          onSubmit={async (event) => {
            event.preventDefault();
            setError('');
            const value = Number(amount.replace(/\D/g, ''));
            if (!Number.isSafeInteger(value) || value <= 0 || value > 1_000_000_000_000)
              return setError('Nhập số tiền nguyên từ 1 đến 1.000.000.000.000 VND.');
            if (value > accounts[from]) return setError('Số dư nguồn không đủ để chuyển đổi.');
            if (
              await save({
                ...data,
                budgetExchanges: [
                  ...data.budgetExchanges,
                  {
                    id: crypto.randomUUID(),
                    userId: PERSONAL_USER_ID,
                    from,
                    to,
                    amount: value,
                    occurredAt: new Date().toISOString(),
                  },
                ],
              })
            ) {
              setAmount('');
              done();
            }
          }}
        >
          <fieldset disabled={busy}>
            <div className="exchange-sources">
              <div className="exchange-source" aria-label={`Chuyển từ ${labels[from]}`}>
                <span>Chuyển từ</span>
                <strong>
                  <Icon
                    icon={from === 'cash' ? faMoneyBillWave : faBuildingColumns}
                    aria-hidden="true"
                  />
                  {labels[from]}
                </strong>
              </div>
              <button
                type="button"
                className="monexa-action monexa-create exchange-swap"
                aria-label="Đảo chiều chuyển đổi"
                title="Đảo chiều chuyển đổi"
                onClick={() => {
                  setFrom(to);
                  setError('');
                }}
              >
                <Icon icon={faRightLeft} />
              </button>
              <div className="exchange-source" aria-label={`Chuyển đến ${labels[to]}`}>
                <span>Chuyển đến</span>
                <strong>
                  <Icon
                    icon={to === 'cash' ? faMoneyBillWave : faBuildingColumns}
                    aria-hidden="true"
                  />
                  {labels[to]}
                </strong>
              </div>
            </div>
            <p
              className={`exchange-balance ${accounts[from] < 0 ? 'is-negative' : accounts[from] > 0 ? 'is-positive' : ''}`}
            >
              <span>Số dư {labels[from].toLocaleLowerCase('vi')}</span>
              <strong>{money(accounts[from])}</strong>
            </p>
            <label>
              Số tiền (VND)
              <input
                aria-label="Số tiền (VND)"
                type="text"
                inputMode="numeric"
                required
                value={amount}
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, '').slice(0, 13);
                  setAmount(digits ? new Intl.NumberFormat('vi-VN').format(Number(digits)) : '');
                }}
              />
            </label>
            {error && <Toast>{error}</Toast>}
            <button
              className="button primary monexa-action monexa-create exchange-submit"
              type="submit"
              disabled={busy}
              aria-busy={busy}
            >
              {busy ? <PendingLabel>Đang chuyển đổi</PendingLabel> : 'Chuyển đổi'}
            </button>
          </fieldset>
        </form>
      ) : (
        <div
          id={`${instanceId}-history`}
          role="tabpanel"
          aria-labelledby={`${instanceId}-history-tab`}
          className="exchange-history"
        >
          <div
            className="exchange-history-rows"
            ref={historyRef}
            role="region"
            aria-label="Danh sách chuyển đổi"
            tabIndex={0}
          >
            {!entries.length && <p>Chưa có lịch sử chuyển đổi.</p>}
            <div className="expense-day-list">
              {[...dayGroups].map(([day, exchanges]) => (
                <section
                  className="expense-day-group"
                  key={day}
                  aria-label={`Chuyển đổi ngày ${day}`}
                >
                  <h3 className="expense-day-heading">
                    <time dateTime={day}>
                      {new Intl.DateTimeFormat('vi-VN', {
                        timeZone: 'Asia/Ho_Chi_Minh',
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        weekday: 'long',
                      }).format(new Date(`${day}T00:00:00+07:00`))}
                    </time>
                  </h3>
                  <ol className="expense-day-card">
                    {exchanges.map((entry) => (
                      <li key={entry.id}>
                        <strong>
                          {labels[entry.from]} → {labels[entry.to]}
                        </strong>
                        <b>{money(entry.amount)}</b>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          </div>
          <VisibleScrollbar state={scrollbar} />
        </div>
      )}
    </div>
  );
}
