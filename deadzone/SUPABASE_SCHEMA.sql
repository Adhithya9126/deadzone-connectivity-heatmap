-- 1. Enable PostGIS for spatial support
create extension if not exists postgis;

-- 2. Create the reports table
create table if not exists public.signal_reports (
    id uuid default gen_random_uuid() primary key,
    created_at timestamptz default now() not null,

    -- Location Data
    lat double precision not null check (lat >= -90 and lat <= 90),
    lng double precision not null check (lng >= -180 and lng <= 180),
    location geometry(Point, 4326),

    -- Report Details
    signal_quality text not null check (signal_quality in ('DEAD_ZONE', 'SPOTTY', 'FAST')),
    connection_type text not null check (connection_type in ('WIFI', 'CELLULAR')),
    carrier_name text check (carrier_name is null or char_length(carrier_name) <= 64),
    note text check (note is null or char_length(note) <= 280),

    -- Metadata
    timestamp timestamptz not null default now(),
    user_id uuid
);

-- 3. Indexes for fast spatial and chronological queries
create index if not exists signal_reports_geo_index
    on public.signal_reports using GIST (location);

create index if not exists signal_reports_lat_lng_index
    on public.signal_reports (lat, lng);

create index if not exists signal_reports_timestamp_index
    on public.signal_reports (timestamp desc);

-- 4. Row Level Security (RLS)
alter table public.signal_reports enable row level security;

-- Allow anyone to VIEW reports
drop policy if exists "Public read access" on public.signal_reports;
create policy "Public read access"
on public.signal_reports for select
using (true);

-- Allow anyone to ADD validated reports
drop policy if exists "Public insert access" on public.signal_reports;
create policy "Public insert access"
on public.signal_reports for insert
with check (
    lat >= -90 and lat <= 90
    and lng >= -180 and lng <= 180
    and signal_quality in ('DEAD_ZONE', 'SPOTTY', 'FAST')
    and connection_type in ('WIFI', 'CELLULAR')
    and (carrier_name is null or char_length(carrier_name) <= 64)
    and (note is null or char_length(note) <= 280)
);
