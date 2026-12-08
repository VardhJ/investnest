// Typed access to the hand-verified SM-REIT distribution sample.
//
// The JSON in `data/sm-reit-index.json` is the source of truth. Every figure
// there carries a `source` key that resolves to an entry in `sources`. Nothing
// in this module estimates, interpolates or fills gaps: missing values stay
// null so the UI can show "not disclosed" instead of a guessed number.
import index from '../../data/sm-reit-index.json';

export type Confidence = 'primary' | 'secondary' | 'derived';

export interface IndexSource {
  id: string;
  label: string;
  publisher: string;
  url: string;
  publishedOn: string;
  kind: string;
  confidence: Confidence;
}

export interface Projection {
  fy: string;
  yieldPct: number;
  source: string;
}

export interface Distribution {
  period: string;
  periodEnd?: string;
  dpu: number;
  ndcfMn?: number;
  yieldOnIssuePct?: number;
  interestPerUnit?: number;
  debtRepaymentPerUnit?: number;
  source: string;
  confidence: Confidence;
  /** False when the period is a stub or part-year and must not be scored against a full-year projection. */
  comparable?: boolean;
  note?: string;
}

export interface Scheme {
  id: string;
  name: string;
  trust: string;
  sebiRegNo: string;
  exchange: string;
  scripSymbol: string;
  scripCode: string | null;
  isin: string | null;
  isinConfidence?: Confidence;
  asset: string;
  assetType: string;
  leasableAreaSqft?: number;
  occupancyPct: number | null;
  listedOn: string;
  issuePrice: number;
  issuePriceBasis: string;
  unitsOutstanding: number;
  latestNavPerUnit: number | null;
  latestNavAsOf: string | null;
  latestNavSource: string | null;
  lastTradedPrice: number | null;
  lastTradedAsOf: string | null;
  priceSource: string | null;
  marketCapMn: number | null;
  projections: Projection[];
  realised: Distribution[];
  componentSplit: 'published' | 'partial' | null;
  componentSplitNote?: string;
}

export interface Observation {
  id: string;
  headline: string;
  detail: string;
  sources: string[];
  confidence: Confidence;
}

interface SmReitIndex {
  asOf: string;
  methodologyVersion: string;
  scopeNote: string;
  universe: {
    registeredSmReits: number;
    listedSchemes: number;
    listedManagers: number;
    note: string;
    source: string;
  };
  sources: IndexSource[];
  schemes: Scheme[];
  observations: Observation[];
}

const parsed = index as unknown as SmReitIndex;

export const smReitIndex = parsed;
export const smReitSchemes = parsed.schemes;
export const smReitSources = parsed.sources;
export const smReitObservations = parsed.observations;

const sourceById = new Map(parsed.sources.map((s) => [s.id, s]));

export function getSource(id: string): IndexSource | undefined {
  return sourceById.get(id);
}

/** Full-year distributions that are genuinely comparable to a full-year projection. */
export function fullYearRealised(scheme: Scheme): Distribution | undefined {
  return scheme.realised.find(
    (d) => /^FY\d+$/.test(d.period) && d.comparable !== false
  );
}

/**
 * Projected minus realised yield for the most recent full year we have both
 * figures for. Returns null rather than guessing when either side is missing.
 */
export function projectionGap(scheme: Scheme): number | null {
  const realised = fullYearRealised(scheme);
  if (!realised || realised.yieldOnIssuePct === undefined) return null;
  const projection = scheme.projections.find((p) => p.fy === realised.period);
  if (!projection) return null;
  return Number((realised.yieldOnIssuePct - projection.yieldPct).toFixed(2));
}

/** Share of the payout that is interest income, for periods that disclose a split. */
export function interestShare(d: Distribution): number | null {
  if (d.interestPerUnit === undefined || !d.dpu) return null;
  return Number(((d.interestPerUnit / d.dpu) * 100).toFixed(1));
}

export function latestDistribution(scheme: Scheme): Distribution | undefined {
  return scheme.realised[scheme.realised.length - 1];
}

export function formatInr(value: number, fractionDigits = 0): string {
  return `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
}
