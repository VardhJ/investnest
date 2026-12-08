import Link from 'next/link';
import type { ReactNode } from 'react';

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

interface LegalPageProps {
  title: string;
  subtitle?: string;
  updated: string;
  sections: LegalSection[];
}

export default function LegalPage({ title, subtitle, updated, sections }: LegalPageProps) {
  return (
    <div className="bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Legal</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-2 text-xs text-slate-500">Last updated: {updated}</p>
        {subtitle && (
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">{subtitle}</p>
        )}

        <div className="mt-10 space-y-8">
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {index + 1}. {section.heading}
              </h2>
              <div className="mt-2 text-sm leading-relaxed text-slate-600 space-y-3">
                {section.body}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-800">Contact</p>
          <p className="mt-1">
            InvestNest · privacy@investnest.in · Grievance Officer: to be appointed. We aim to
            respond to privacy requests within 30 days.
          </p>
          <p className="mt-3">
            See also{' '}
            <Link href="/terms" className="text-emerald-700 font-semibold hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/disclaimer" className="text-emerald-700 font-semibold hover:underline">
              Regulatory Disclaimer
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
