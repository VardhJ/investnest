import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Auction Alerts',
  robots: { index: false, follow: false, nocache: true },
};

export default function AlertsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
