'use client';
import { useSyncExternalStore, type ReactNode } from 'react';
import './debt-history-card.css';
import './debt-history-mobile.css';

function subscribe(onChange: () => void) {
  const media = window.matchMedia('(max-width: 1023px)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
const getMobile = () => window.matchMedia('(max-width: 1023px)').matches;
const getServerMobile = () => false;

type CardProps = { children: ReactNode };

function HistoryCard({ children, mobile }: CardProps & { mobile: boolean }) {
  return (
    <article
      className={
        mobile
          ? 'card debt-history-card-mobile'
          : 'card compact-debt-card debt-history-card-desktop'
      }
    >
      {children}
    </article>
  );
}

export function DesktopDebtHistoryCard({ children }: CardProps) {
  return <HistoryCard mobile={false}>{children}</HistoryCard>;
}

export function MobileDebtHistoryCard({ children }: CardProps) {
  return <HistoryCard mobile>{children}</HistoryCard>;
}

export default function DebtHistoryCard({ children }: CardProps) {
  const mobile = useSyncExternalStore(subscribe, getMobile, getServerMobile);
  // Keep the shared history mounted when the viewport changes so filters survive.
  return <HistoryCard mobile={mobile}>{children}</HistoryCard>;
}
