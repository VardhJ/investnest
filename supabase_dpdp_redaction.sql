-- One-off DPDP backfill: strip personal data from already-published notices.
--
-- The scraper now avoids writing these fields, but rows ingested before the fix
-- still contain borrower / owner / officer names in `properties.description`.
-- Run this once in the Supabase SQL editor, then re-run the scraper so the
-- tenure-only ownership line is restored.
--
-- Review the affected rows first:
--   select id, description from properties
--   where description ~* 'Borrower[^:]*:|Authorized Officer:|Ownership:'
--   limit 20;

update properties
set description = trim(
  both ' |' from regexp_replace(
    description,
    '(^|\|)\s*Borrower[^:]*:[^|]*',
    '\1',
    'gi'
  )
)
where description ~* 'Borrower[^:]*:';

update properties
set description = trim(
  both ' |' from regexp_replace(
    description,
    '(^|\|)\s*Authori[sz]ed Officer:[^|]*',
    '\1',
    'gi'
  )
)
where description ~* 'Authori[sz]ed Officer:';

-- Remove ownership lines that carry a name. Tenure-only lines (freehold /
-- leasehold) are preserved so the published record stays useful.
update properties
set description = trim(
  both ' |' from regexp_replace(
    description,
    '(^|\|)\s*Ownership:\s*(?!Freehold|Leasehold)[^|]*',
    '\1',
    'gi'
  )
)
where description ~* 'Ownership:'
  and description ~* 'Ownership:\s*(?!Freehold|Leasehold)';
