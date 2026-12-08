-- Phase 1 data foundation: source registry, ingestion audit trail, and
-- provenance-backed snapshots for the three moat datasets.
--
-- Run this once in the Supabase SQL editor (or `supabase db push`).
-- It is idempotent: every statement uses IF NOT EXISTS / OR REPLACE.
--
-- After running, seed the registry from the repo:
--   python -m scraper.ingest.seed_sources

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Source registry
-- ---------------------------------------------------------------------------
create table if not exists data_sources (
  id           text primary key,
  dataset      text not null check (dataset in ('reits', 'bonds', 'sarfaesi', 'p2p', 'sif', 'fractional')),
  name         text not null,
  publisher    text,
  url          text not null,
  method       text not null check (method in ('api', 'html', 'pdf', 'manual')),
  cadence      text not null check (cadence in ('realtime', 'daily', 'weekly', 'monthly', 'quarterly', 'event')),
  legal_status text not null default 'review'
               check (legal_status in ('public_filing', 'public_page', 'needs_consent', 'manual_only', 'blocked', 'review')),
  priority     smallint not null default 2 check (priority between 1 and 3),
  enabled      boolean not null default true,
  fields       text[] not null default '{}',
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Ingestion run audit trail
-- ---------------------------------------------------------------------------
create table if not exists ingest_runs (
  id              uuid primary key default gen_random_uuid(),
  source_id       text references data_sources(id) on delete set null,
  dataset         text not null,
  started_at      timestamptz not null default now(),
  finished_at     timestamptz,
  status          text not null default 'running'
                  check (status in ('running', 'success', 'partial', 'failed')),
  records_fetched int not null default 0,
  records_written int not null default 0,
  records_skipped int not null default 0,
  error           text,
  git_sha         text,
  metadata        jsonb not null default '{}'
);

create index if not exists ingest_runs_source_idx on ingest_runs (source_id, started_at desc);
create index if not exists ingest_runs_dataset_idx on ingest_runs (dataset, started_at desc);
create index if not exists ingest_runs_status_idx on ingest_runs (status, started_at desc);

-- ---------------------------------------------------------------------------
-- 3. Raw capture layer (replay + audit)
--
-- Store the exact bytes/JSON we fetched, keyed by content hash, so a parser
-- bug can be re-run without re-hitting the source. Bodies larger than ~1 MB
-- should go to Supabase Storage and be referenced via storage_path.
-- ---------------------------------------------------------------------------
create table if not exists raw_documents (
  id            uuid primary key default gen_random_uuid(),
  source_id     text references data_sources(id) on delete set null,
  run_id        uuid references ingest_runs(id) on delete set null,
  url           text not null,
  content_sha256 text not null,
  content_type  text,
  http_status   int,
  byte_size     int,
  fetched_at    timestamptz not null default now(),
  storage_path  text,
  body          text,
  metadata      jsonb not null default '{}',
  unique (content_sha256, url)
);

create index if not exists raw_documents_source_idx on raw_documents (source_id, fetched_at desc);
create index if not exists raw_documents_run_idx on raw_documents (run_id);

-- ---------------------------------------------------------------------------
-- 4. Dataset snapshots
--
-- One row per (instrument, as_of_date, source). Never update in place: a new
-- quarter inserts a new row, which gives a free audit trail and lets the UI
-- show distribution / rating history.
-- ---------------------------------------------------------------------------
create table if not exists reit_snapshots (
  id                    uuid primary key default gen_random_uuid(),
  instrument_id         text not null,
  name                  text not null,
  ticker                text,
  isin                  text,
  category              text check (category in ('listed-reit', 'sm-reit', 'listed-invit')),
  as_of_date            date not null,
  price                 numeric(14, 2),
  nav_per_unit          numeric(14, 2),
  dpu_ttm               numeric(14, 4),
  distribution_yield_pct numeric(8, 4),
  aum_crores            numeric(14, 2),
  occupancy_pct         numeric(6, 2),
  wale_years            numeric(6, 2),
  gearing_pct           numeric(6, 2),
  interest_pct          numeric(6, 2),
  dividend_pct          numeric(6, 2),
  return_of_capital_pct numeric(6, 2),
  other_pct             numeric(6, 2),
  source_id             text references data_sources(id) on delete set null,
  run_id                uuid references ingest_runs(id) on delete set null,
  source_url            text,
  retrieved_at          timestamptz not null default now(),
  method                text,
  confidence            numeric(3, 2) not null default 0.8 check (confidence between 0 and 1),
  notes                 text,
  unique (instrument_id, as_of_date, source_id)
);

create index if not exists reit_snapshots_instrument_idx on reit_snapshots (instrument_id, as_of_date desc);

create table if not exists bond_snapshots (
  id                uuid primary key default gen_random_uuid(),
  bond_id           text not null,
  issuer            text not null,
  instrument_name   text,
  isin              text,
  platform          text,
  coupon_pct        numeric(8, 4),
  ytm_pct           numeric(8, 4),
  tenure_months     int,
  maturity_date     date,
  rating            text,
  rating_agency     text,
  rating_outlook    text,
  min_investment    bigint,
  secured           boolean,
  payment_frequency text,
  call_put          text,
  as_of_date        date not null,
  source_id         text references data_sources(id) on delete set null,
  run_id            uuid references ingest_runs(id) on delete set null,
  source_url        text,
  retrieved_at      timestamptz not null default now(),
  method            text,
  confidence        numeric(3, 2) not null default 0.8 check (confidence between 0 and 1),
  notes             text,
  unique (bond_id, as_of_date, source_id)
);

create index if not exists bond_snapshots_bond_idx on bond_snapshots (bond_id, as_of_date desc);
create index if not exists bond_snapshots_rating_idx on bond_snapshots (rating_agency, rating);

create table if not exists sarfaesi_outcomes (
  id                     uuid primary key default gen_random_uuid(),
  property_ref           text not null,
  bank                   text,
  city                   text,
  state                  text,
  property_type          text,
  reserve_price          bigint,
  emd                    bigint,
  auction_date           date,
  result                 text not null default 'unknown'
                         check (result in ('sold', 'unsold', 'cancelled', 'postponed', 'unknown')),
  sale_price             bigint,
  num_bidders            int,
  discount_vs_reserve_pct numeric(6, 2),
  discount_vs_circle_pct numeric(6, 2),
  notice_url             text,
  source_id              text references data_sources(id) on delete set null,
  run_id                 uuid references ingest_runs(id) on delete set null,
  retrieved_at           timestamptz not null default now(),
  method                 text,
  confidence             numeric(3, 2) not null default 0.6 check (confidence between 0 and 1),
  notes                  text,
  unique (property_ref, auction_date, source_id)
);

create index if not exists sarfaesi_outcomes_city_idx on sarfaesi_outcomes (city, auction_date desc);
create index if not exists sarfaesi_outcomes_result_idx on sarfaesi_outcomes (result, auction_date desc);

-- ---------------------------------------------------------------------------
-- 5. Provenance columns on the existing properties table
-- ---------------------------------------------------------------------------
alter table properties add column if not exists first_seen_at timestamptz;
alter table properties add column if not exists last_seen_at timestamptz;
alter table properties add column if not exists scrape_count int not null default 0;

alter table properties add column if not exists price_history jsonb not null default '[]';

alter table properties add column if not exists source_id text references data_sources(id);
alter table properties add column if not exists retrieved_at timestamptz;
alter table properties add column if not exists as_of_date date;

create index if not exists properties_source_idx on properties (source_id, last_seen_at desc);

-- ---------------------------------------------------------------------------
-- 6. Published views
-- ---------------------------------------------------------------------------
create or replace view latest_reit_snapshots
with (security_invoker = true) as
select distinct on (instrument_id) *
from reit_snapshots
order by instrument_id, as_of_date desc, retrieved_at desc;

create or replace view latest_bond_snapshots
with (security_invoker = true) as
select distinct on (bond_id) *
from bond_snapshots
order by bond_id, as_of_date desc, retrieved_at desc;

create or replace view source_freshness
with (security_invoker = true) as
select
  s.id,
  s.dataset,
  s.name,
  s.cadence,
  s.enabled,
  max(r.finished_at) filter (where r.status in ('success', 'partial')) as last_success_at,
  count(r.id) filter (where r.started_at > now() - interval '30 days') as runs_30d
from data_sources s
left join ingest_runs r on r.source_id = s.id
group by s.id, s.dataset, s.name, s.cadence, s.enabled;

-- ---------------------------------------------------------------------------
-- 7. Row Level Security
--
-- Registry and published snapshots are public read. Raw captures and run logs
-- stay private; the service-role key used by ingestion bypasses RLS.
-- ---------------------------------------------------------------------------
alter table data_sources enable row level security;
alter table ingest_runs enable row level security;
alter table raw_documents enable row level security;
alter table reit_snapshots enable row level security;
alter table bond_snapshots enable row level security;
alter table sarfaesi_outcomes enable row level security;

drop policy if exists "Public read data sources" on data_sources;
create policy "Public read data sources" on data_sources for select using (true);

drop policy if exists "Public read reit snapshots" on reit_snapshots;
create policy "Public read reit snapshots" on reit_snapshots for select using (true);

drop policy if exists "Public read bond snapshots" on bond_snapshots;
create policy "Public read bond snapshots" on bond_snapshots for select using (true);

drop policy if exists "Public read sarfaesi outcomes" on sarfaesi_outcomes;
create policy "Public read sarfaesi outcomes" on sarfaesi_outcomes for select using (true);
