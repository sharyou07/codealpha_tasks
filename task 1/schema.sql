-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query)

create table if not exists urls (
  id bigint generated always as identity primary key,
  short_code text not null unique,
  original_url text not null,
  created_at timestamptz not null default now(),
  click_count integer not null default 0
);

-- `unique` above already creates a unique index, but this is explicit
-- and harmless if it already exists.
create unique index if not exists urls_short_code_idx on urls (short_code);

-- Row Level Security -----------------------------------------------------
-- This table is only ever written to and read from the Flask backend,
-- never directly from a browser. See README.md ("Row Level Security")
-- for the trade-off of disabling it vs. using the service_role key.
alter table urls disable row level security;
