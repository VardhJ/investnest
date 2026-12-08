// Canonical registry of Phase 1 upstream data sources.
//
// The single source of truth is `data/sources.json` so that both the Next.js
// app and the Python ingestion workers read the same list. Do not duplicate
// source metadata here.
import registry from '../../data/sources.json';

export type DatasetId = 'reits' | 'bonds' | 'sarfaesi' | 'p2p' | 'sif' | 'fractional';

export type SourceMethod = 'api' | 'html' | 'pdf' | 'manual';

export type SourceCadence =
  | 'realtime'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'event';

export type LegalStatus =
  | 'public_filing'
  | 'public_page'
  | 'needs_consent'
  | 'manual_only'
  | 'blocked'
  | 'review';

export interface DataSource {
  id: string;
  dataset: DatasetId;
  name: string;
  publisher: string;
  url: string;
  method: SourceMethod;
  cadence: SourceCadence;
  legalStatus: LegalStatus;
  priority: 1 | 2 | 3;
  enabled: boolean;
  fields: string[];
  notes: string;
}

interface SourceRegistry {
  version: number;
  updatedAt: string;
  sources: DataSource[];
}

const parsed = registry as unknown as SourceRegistry;

export const dataSources: DataSource[] = parsed.sources;

export const dataSourcesByDataset: Record<DatasetId, DataSource[]> = {
  reits: [],
  bonds: [],
  sarfaesi: [],
  p2p: [],
  sif: [],
  fractional: [],
};

for (const source of dataSources) {
  dataSourcesByDataset[source.dataset].push(source);
}

export function getDataSource(id: string): DataSource | undefined {
  return dataSources.find((source) => source.id === id);
}

export const DATASET_LABELS: Record<DatasetId, string> = {
  reits: 'REITs, SM-REITs & InvITs',
  bonds: 'OBPP & Corporate Bonds',
  sarfaesi: 'SARFAESI Auctions',
  p2p: 'NBFC-P2P Lending',
  sif: 'Specialised Investment Funds',
  fractional: 'Fractional Real Estate',
};

/** Human-readable cadence, used in "as of" and freshness labels. */
export const CADENCE_LABELS: Record<SourceCadence, string> = {
  realtime: 'real-time',
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
  quarterly: 'quarterly',
  event: 'per event',
};
