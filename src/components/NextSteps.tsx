import Link from 'next/link';

export interface NextStepLink {
  href: string;
  label: string;
  description?: string;
}

interface NextStepsProps {
  title?: string;
  subtitle?: string;
  links: NextStepLink[];
  tone?: 'light' | 'dark';
}

/**
 * Shared "keep moving" block. Every listing and article page ends with a set of
 * concrete next destinations so no visit terminates on a dead page.
 */
export default function NextSteps({
  title = 'Continue exploring',
  subtitle,
  links,
  tone = 'light',
}: NextStepsProps) {
  const isDark = tone === 'dark';

  return (
    <section
      className={`mt-8 rounded-2xl border p-6 sm:p-7 ${
        isDark
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div className="mb-4">
        <h2 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
        {subtitle && (
          <p className={`mt-1 text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
            {subtitle}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {links.map((link) => (
          <Link
            key={link.href + link.label}
            href={link.href}
            className={`group flex items-start justify-between gap-3 rounded-xl border px-4 py-3 transition ${
              isDark
                ? 'border-slate-800 bg-slate-950/40 hover:border-emerald-500/60 hover:bg-slate-950'
                : 'border-slate-200 bg-slate-50/60 hover:border-emerald-500/60 hover:bg-emerald-50/40'
            }`}
          >
            <span>
              <span
                className={`block text-xs font-bold ${
                  isDark ? 'text-slate-100 group-hover:text-emerald-400' : 'text-slate-800 group-hover:text-emerald-700'
                }`}
              >
                {link.label}
              </span>
              {link.description && (
                <span className={`mt-0.5 block text-[11px] leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {link.description}
                </span>
              )}
            </span>
            <svg
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isDark ? 'text-slate-500 group-hover:text-emerald-400' : 'text-slate-400 group-hover:text-emerald-600'
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </section>
  );
}
