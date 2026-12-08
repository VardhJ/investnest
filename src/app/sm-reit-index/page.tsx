import type { Metadata } from 'next';
import Link from 'next/link';
import {
  smReitIndex,
  smReitObservations,
  getSource,
  projectionGap,
  fullYearRealised,
  interestShare,
  latestDistribution,
  formatInr,
  type Scheme,
} from '@/data/smReitIndex';

export const metadata: Metadata = {
  title: 'SM-REIT Distribution Tracker: Projected vs Realised Yield',
  description:
    'Every listed SM-REIT scheme in India, with the distribution yield promised in the offer document next to the distribution actually paid, sourced from exchange filings.',
  alternates: { canonical: '/sm-reit-index' },
};

function SourceLink({ id, children }: { id: string; children?: React.ReactNode }) {
  const source = getSource(id);
  if (!source) return <span>{children}</span>;
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-emerald-700 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800"
      title={`${source.label} · ${source.publisher} · ${source.publishedOn}`}
    >
      {children ?? source.kind}
    </a>
  );
}

function ConfidenceBadge({ confidence }: { confidence: 'primary' | 'secondary' | 'derived' }) {
  const styles: Record<string, string> = {
    primary: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    secondary: 'bg-amber-50 text-amber-800 ring-amber-200',
    derived: 'bg-slate-100 text-slate-600 ring-slate-200',
  };
  const labels: Record<string, string> = {
    primary: 'Primary filing',
    secondary: 'News summary',
    derived: 'Derived',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${styles[confidence]}`}
    >
      {labels[confidence]}
    </span>
  );
}

function GapCell({ scheme }: { scheme: Scheme }) {
  const gap = projectionGap(scheme);
  if (gap === null) {
    const partial = scheme.realised.find((d) => /^FY\d+$/.test(d.period) && d.comparable === false);
    return (
      <span className="text-slate-400">
        {partial ? 'Part year, not comparable' : 'No full year yet'}
      </span>
    );
  }
  const negative = gap < 0;
  return (
    <span className={negative ? 'font-semibold text-rose-600' : 'font-semibold text-emerald-700'}>
      {gap > 0 ? '+' : ''}
      {gap.toFixed(2)} pp
    </span>
  );
}

function SchemeCard({ scheme }: { scheme: Scheme }) {
  const latest = latestDistribution(scheme);
  const latestShare = latest ? interestShare(latest) : null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{scheme.name}</h2>
          <p className="mt-1 text-sm text-slate-600">{scheme.asset}</p>
          <p className="mt-1 text-xs text-slate-500">
            {scheme.exchange} · {scheme.scripSymbol}
            {scheme.scripCode ? ` · Scrip ${scheme.scripCode}` : ''}
            {scheme.isin ? ` · ISIN ${scheme.isin}` : ''} · Listed{' '}
            {new Date(scheme.listedOn).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Issue price</p>
          <p className="text-sm font-bold text-slate-900">{formatInr(scheme.issuePrice)}</p>
          <p className="mt-1 text-[10px] text-slate-500">{scheme.unitsOutstanding.toLocaleString('en-IN')} units</p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">NAV / unit</dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900">
            {scheme.latestNavPerUnit ? formatInr(scheme.latestNavPerUnit) : '—'}
          </dd>
          <dd className="text-[10px] text-slate-500">
            {scheme.latestNavAsOf ? `as of ${scheme.latestNavAsOf}` : 'not disclosed'}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Occupancy</dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900">
            {scheme.occupancyPct !== null ? `${scheme.occupancyPct}%` : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Latest DPU</dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900">
            {latest ? formatInr(latest.dpu, 2) : '—'}
          </dd>
          <dd className="text-[10px] text-slate-500">{latest?.period}</dd>
        </div>
        <div>
          <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Interest share
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-900">
            {latestShare !== null ? `${latestShare}%` : 'Not disclosed'}
          </dd>
          <dd className="text-[10px] text-slate-500">
            {latestShare !== null ? 'of latest payout' : 'no split published'}
          </dd>
        </div>
      </dl>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <caption className="sr-only">
            Declared distributions for {scheme.name}, with the interest and debt-repayment split
            where the filing discloses it.
          </caption>
          <thead>
            <tr className="border-b border-slate-200 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-2 pr-3">Period</th>
              <th scope="col" className="py-2 pr-3 text-right">DPU</th>
              <th scope="col" className="py-2 pr-3 text-right">Interest</th>
              <th scope="col" className="py-2 pr-3 text-right">Debt repayment</th>
              <th scope="col" className="py-2 pr-3 text-right">NDCF (₹ mn)</th>
              <th scope="col" className="py-2">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scheme.realised.map((d) => (
              <tr key={`${scheme.id}-${d.period}`} className="align-top">
                <th scope="row" className="py-2 pr-3 text-left font-medium text-slate-800">
                  {d.period}
                  {d.note && (
                    <span className="mt-0.5 block text-[10px] font-normal leading-snug text-slate-500">
                      {d.note}
                    </span>
                  )}
                </th>
                <td className="py-2 pr-3 text-right font-semibold tabular-nums text-slate-900">
                  {formatInr(d.dpu, 2)}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums text-slate-700">
                  {d.interestPerUnit !== undefined ? formatInr(d.interestPerUnit, 2) : '—'}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums text-slate-700">
                  {d.debtRepaymentPerUnit !== undefined
                    ? formatInr(d.debtRepaymentPerUnit, 2)
                    : '—'}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums text-slate-700">
                  {d.ndcfMn !== undefined ? d.ndcfMn.toFixed(2) : '—'}
                </td>
                <td className="py-2">
                  <SourceLink id={d.source} />
                  <span className="mt-1 block">
                    <ConfidenceBadge confidence={d.confidence} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {scheme.componentSplitNote && (
        <p className="mt-3 text-xs leading-relaxed text-slate-500">{scheme.componentSplitNote}</p>
      )}

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        <span className="font-semibold text-slate-700">Issue price basis: </span>
        {scheme.issuePriceBasis}
      </p>
    </section>
  );
}

export default function SmReitIndexPage() {
  return (
    <div className="bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Research sample</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          SM-REIT Distribution Tracker
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
          The yield promised in an SM-REIT offer document, next to the distribution actually paid.
          Every figure traces to an exchange filing, an annual report or a SEBI document, and each
          is labelled by source quality.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
          <span>
            <span className="font-semibold text-slate-800">Universe:</span>{' '}
            {smReitIndex.universe.listedSchemes} listed schemes ·{' '}
            {smReitIndex.universe.registeredSmReits} SEBI-registered SM REITs
          </span>
          <span>
            <span className="font-semibold text-slate-800">As of:</span> {smReitIndex.asOf}
          </span>
          <span>
            <span className="font-semibold text-slate-800">Methodology:</span> v
            {smReitIndex.methodologyVersion}
          </span>
        </div>

        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
          <span className="font-semibold">Why this sample exists. </span>
          {smReitIndex.universe.note}
        </div>

        <h2 className="mt-12 text-lg font-bold text-slate-900">What the filings show</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {smReitObservations.map((observation) => (
            <div
              key={observation.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-sm font-bold leading-snug text-slate-900">{observation.headline}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{observation.detail}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ConfidenceBadge confidence={observation.confidence} />
                {observation.sources.map((id) => (
                  <span key={id} className="text-[10px] text-slate-500">
                    <SourceLink id={id} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <h2 className="mt-12 text-lg font-bold text-slate-900">Projected vs realised</h2>
        <p className="mt-1 text-sm text-slate-600">
          Only full financial years are compared. Part-year periods are excluded so a stub period is
          never scored against a twelve-month projection.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th scope="col" className="px-4 py-3">Scheme</th>
                <th scope="col" className="px-4 py-3 text-right">Projected FY26</th>
                <th scope="col" className="px-4 py-3 text-right">Realised FY26</th>
                <th scope="col" className="px-4 py-3 text-right">Gap</th>
                <th scope="col" className="px-4 py-3 text-right">DPU FY26</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {smReitIndex.schemes.map((scheme) => {
                const comparable = fullYearRealised(scheme);
                const fy26 = scheme.realised.find((d) => d.period === 'FY26');
                const projection = scheme.projections.find((p) => p.fy === 'FY26');
                return (
                  <tr key={scheme.id}>
                    <th scope="row" className="px-4 py-3 text-left font-medium text-slate-800">
                      {scheme.name}
                    </th>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                      {projection ? `${projection.yieldPct.toFixed(2)}%` : 'Not listed'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                      {fy26?.yieldOnIssuePct !== undefined ? (
                        <>
                          {fy26.yieldOnIssuePct.toFixed(2)}%
                          {fy26.comparable === false && (
                            <span className="text-slate-400" title="Part year, annualised by the manager">
                              {' '}†
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-400">Not listed in FY26</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <GapCell scheme={scheme} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                      {comparable ? formatInr(comparable.dpu, 2) : fy26 ? formatInr(fy26.dpu, 2) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
          <span aria-hidden="true">†</span> marks a part-year figure. Titania listed on 1 Aug 2025,
          so its FY26 DPU covers eight months and its 9.00% is the manager&rsquo;s own annualised
          yield on issue price — not a part-period return, and not scored against the projection.
          Celestia listed in April 2026 and has no FY26 at all. Only Platina has a full twelve months
          behind it, which is why only one gap is shown.
        </p>

        <h2 className="mt-12 text-lg font-bold text-slate-900">Scheme detail</h2>
        <div className="mt-4 space-y-6">
          {smReitIndex.schemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} />
          ))}
        </div>

        <h2 className="mt-12 text-lg font-bold text-slate-900">Method</h2>
        <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600">
          <p>
            <span className="font-semibold text-slate-800">Source quality is labelled.</span>{' '}
            <em>Primary filing</em> means we read the number in the scheme&rsquo;s own document — an
            annual report, a board-outcome filing, a SEBI offer document or a BSE notice.{' '}
            <em>News summary</em> means the number came from a news report of a filing we could not
            open directly. <em>Derived</em> means arithmetic on primary figures, shown with the
            calculation.
          </p>
          <p>
            <span className="font-semibold text-slate-800">Blanks are blanks.</span> Where a scheme
            has not published the interest-versus-repayment split, the cell reads &ldquo;not
            disclosed&rdquo;. We do not estimate it from portfolio-level figures, because the split
            per unit depends on how the manager allocates scheme expenses.
          </p>
          <p>
            <span className="font-semibold text-slate-800">Yield on issue price, not market price.</span>{' '}
            Distribution yield is annualised DPU divided by the price at which the units were issued,
            which is the basis the managers themselves report. Market-price yield moves with a very
            thin secondary market and is not a stable comparison.
          </p>
          <p>
            <span className="font-semibold text-slate-800">What this is not.</span> This is a
            factual record of declared distributions. It is not a ranking, a recommendation or a
            forecast. See our{' '}
            <Link href="/disclaimer" className="font-semibold text-emerald-700 hover:underline">
              regulatory disclaimer
            </Link>
            .
          </p>
        </div>

        <div className="mt-12 rounded-2xl border border-slate-900 bg-slate-900 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white">
            The full index is quarterly, per scheme, with the income split
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            This page is a sample of one manager&rsquo;s three schemes. The subscription adds every
            registered SM REIT as it lists, the projected-versus-realised series per scheme, the
            interest-versus-debt-repayment split each quarter, NAV per unit, occupancy and the
            disclosure date for each filing. Delivered as a CSV and a quarterly PDF.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <a
              href="mailto:hello@investnest.in?subject=SM-REIT%20index%20pilot"
              className="inline-flex items-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Ask for the pilot terms
            </a>
            <span className="text-xs text-slate-400">
              ₹25,000 for a 30-day pilot · refunded if the data is not what we described
            </span>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Sources used on this page</h2>
          <ul className="mt-3 space-y-2 text-xs text-slate-600">
            {smReitIndex.sources.map((source) => (
              <li key={source.id} className="flex flex-wrap items-baseline gap-x-2">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-emerald-700 hover:underline"
                >
                  {source.label}
                </a>
                <span className="text-slate-400">
                  {source.publisher} · {source.publishedOn} · {source.kind}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
