-- DPDP Act, 2023 compliance: consented lead storage.
--
-- Run in the Supabase SQL editor. Idempotent.
--
-- Design notes:
--  * Public readers get no access. Only the service-role key (server-side API
--    route) reads or writes this table.
--  * `consent_at` and `consent_version` are the audit trail for the consent.
--  * `unsubscribe_token` supports one-click removal without a login.
--  * Retention: delete unsubscribed rows, and rows inactive for 24 months.

create extension if not exists pgcrypto;

create table if not exists lead_subscribers (
  id                uuid primary key default gen_random_uuid(),
  email             text not null unique,
  city              text,
  asset_type        text,
  max_price         bigint,
  consent_at        timestamptz not null,
  consent_version   text not null,
  source_path       text,
  created_at        timestamptz not null default now(),
  unsubscribe_token uuid not null default gen_random_uuid(),
  unsubscribed_at   timestamptz
);

create index if not exists lead_subscribers_created_idx
  on lead_subscribers (created_at desc);

create index if not exists lead_subscribers_token_idx
  on lead_subscribers (unsubscribe_token);

alter table lead_subscribers enable row level security;

-- Intentionally no public policies: anon/authenticated keys cannot read or
-- write. The service-role key used by /api/lead-alerts bypasses RLS.

-- Optional retention job (run weekly):
--   delete from lead_subscribers
--   where unsubscribed_at is not null
--      or created_at < now() - interval '24 months';
