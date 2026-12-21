create extension if not exists pgcrypto;
create extension if not exists postgis;

create type public.user_role as enum ('passenger','driver','admin');
create type public.driver_status as enum ('pending','offline','online','on_trip','suspended');
create type public.ride_status as enum ('searching','accepted','arriving','in_progress','completed','cancelled');
create type public.ride_category as enum ('economy','comfort','family','premium','delivery');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text unique,
  role public.user_role not null default 'passenger',
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null unique,
  name_en text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.service_zones (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  name text not null,
  boundary geography(multipolygon,4326),
  is_active boolean not null default true
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  category public.ride_category not null default 'economy',
  make text not null,
  model text not null,
  model_year integer check (model_year between 1980 and 2100),
  color text not null,
  plate_number text not null unique,
  seats smallint not null default 4 check (seats between 1 and 12),
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.drivers (
  id uuid primary key references public.profiles(id) on delete cascade,
  status public.driver_status not null default 'pending',
  is_approved boolean not null default false,
  rating numeric(3,2) not null default 5 check (rating between 0 and 5),
  completed_rides integer not null default 0 check (completed_rides >= 0),
  last_location geography(point,4326),
  last_location_at timestamptz,
  created_at timestamptz not null default now()
);
create index drivers_last_location_gix on public.drivers using gist(last_location);

create table public.driver_documents (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  document_type text not null,
  storage_path text not null,
  review_status text not null default 'pending' check (review_status in ('pending','approved','rejected')),
  rejection_reason text,
  created_at timestamptz not null default now()
);

create table public.ride_types (
  id uuid primary key default gen_random_uuid(),
  category public.ride_category not null unique,
  label_ar text not null,
  is_active boolean not null default true
);

create table public.pricing_rules (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  category public.ride_category not null,
  currency_code text not null default 'SYP',
  base_fare_minor bigint not null check (base_fare_minor >= 0),
  per_km_minor bigint not null check (per_km_minor >= 0),
  per_minute_minor bigint not null default 0 check (per_minute_minor >= 0),
  platform_commission_bps integer not null default 1000 check (platform_commission_bps between 0 and 5000),
  is_active boolean not null default true,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  unique(city_id,category,version)
);

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  passenger_id uuid not null references public.profiles(id),
  driver_id uuid references public.drivers(id),
  city_id uuid not null references public.cities(id),
  category public.ride_category not null,
  status public.ride_status not null default 'searching',
  pickup_label text not null,
  destination_label text not null,
  pickup geography(point,4326) not null,
  destination geography(point,4326) not null,
  estimated_distance_m integer check (estimated_distance_m is null or estimated_distance_m > 0),
  estimated_duration_s integer check (estimated_duration_s is null or estimated_duration_s > 0),
  estimated_fare_minor bigint not null check (estimated_fare_minor >= 0),
  final_fare_minor bigint check (final_fare_minor is null or final_fare_minor >= 0),
  currency_code text not null default 'SYP',
  pricing_version integer not null,
  requested_at timestamptz not null default now(),
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_at timestamptz not null default now()
);
create index rides_passenger_created_idx on public.rides(passenger_id,created_at desc);
create index rides_driver_created_idx on public.rides(driver_id,created_at desc);
create index rides_status_created_idx on public.rides(status,created_at);

create table public.ride_offers (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  driver_id uuid not null references public.drivers(id),
  status text not null default 'pending' check (status in ('pending','accepted','rejected','expired')),
  expires_at timestamptz not null,
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  unique(ride_id,driver_id)
);

create table public.ride_locations (
  id bigint generated always as identity primary key,
  ride_id uuid not null references public.rides(id) on delete cascade,
  driver_id uuid not null references public.drivers(id),
  location geography(point,4326) not null,
  recorded_at timestamptz not null default now()
);
create index ride_locations_ride_time_idx on public.ride_locations(ride_id,recorded_at desc);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null unique references public.rides(id),
  amount_minor bigint not null check (amount_minor >= 0),
  currency_code text not null default 'SYP',
  method text not null default 'cash' check (method in ('cash','electronic')),
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  confirmed_by uuid references public.profiles(id),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.driver_earnings (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null unique references public.rides(id),
  driver_id uuid not null references public.drivers(id),
  gross_minor bigint not null check (gross_minor >= 0),
  commission_minor bigint not null check (commission_minor >= 0),
  net_minor bigint not null check (net_minor >= 0),
  currency_code text not null default 'SYP',
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid not null references public.rides(id),
  passenger_id uuid not null references public.profiles(id),
  driver_id uuid not null references public.drivers(id),
  score smallint not null check (score between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique(ride_id,passenger_id)
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid references public.rides(id),
  reporter_id uuid not null references public.profiles(id),
  subject text not null,
  details text not null,
  status text not null default 'open' check (status in ('open','investigating','resolved','closed')),
  created_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id bigint generated always as identity primary key,
  admin_id uuid not null references public.profiles(id),
  action text not null,
  target_table text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Roles are assigned by trusted server/admin workflows, never by client profile updates.
create or replace function public.current_user_role()
returns public.user_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.service_zones enable row level security;
alter table public.vehicles enable row level security;
alter table public.drivers enable row level security;
alter table public.driver_documents enable row level security;
alter table public.ride_types enable row level security;
alter table public.pricing_rules enable row level security;
alter table public.rides enable row level security;
alter table public.ride_offers enable row level security;
alter table public.ride_locations enable row level security;
alter table public.payments enable row level security;
alter table public.driver_earnings enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.ratings enable row level security;
alter table public.complaints enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.app_settings enable row level security;

create policy "profiles read self or admin" on public.profiles for select using (id=auth.uid() or public.current_user_role()='admin');
create policy "profiles update self nonprivileged" on public.profiles for update using (id=auth.uid()) with check (id=auth.uid() and role=public.current_user_role());
create policy "cities public active read" on public.cities for select using (is_active or public.current_user_role()='admin');
create policy "service zones public active read" on public.service_zones for select using (is_active or public.current_user_role()='admin');
create policy "ride types active read" on public.ride_types for select using (is_active or public.current_user_role()='admin');
create policy "pricing active read" on public.pricing_rules for select using (is_active or public.current_user_role()='admin');
create policy "drivers visible when approved" on public.drivers for select using (id=auth.uid() or (is_approved and status='online') or public.current_user_role()='admin');
create policy "driver update own limited row" on public.drivers for update using (id=auth.uid()) with check (id=auth.uid());
create policy "vehicles read own or approved" on public.vehicles for select using (driver_id=auth.uid() or is_approved or public.current_user_role()='admin');
create policy "vehicles insert own" on public.vehicles for insert with check (driver_id=auth.uid());
create policy "documents read own or admin" on public.driver_documents for select using (driver_id=auth.uid() or public.current_user_role()='admin');
create policy "documents insert own" on public.driver_documents for insert with check (driver_id=auth.uid());
create policy "rides participant read" on public.rides for select using (passenger_id=auth.uid() or driver_id=auth.uid() or public.current_user_role()='admin');
create policy "passenger creates own ride" on public.rides for insert with check (passenger_id=auth.uid() and driver_id is null and status='searching');
create policy "ride offers driver or admin read" on public.ride_offers for select using (driver_id=auth.uid() or public.current_user_role()='admin');
create policy "ride locations participants read" on public.ride_locations for select using (exists(select 1 from public.rides r where r.id=ride_id and (r.passenger_id=auth.uid() or r.driver_id=auth.uid())) or public.current_user_role()='admin');
create policy "payment ride participants read" on public.payments for select using (exists(select 1 from public.rides r where r.id=ride_id and (r.passenger_id=auth.uid() or r.driver_id=auth.uid())) or public.current_user_role()='admin');
create policy "earnings driver read" on public.driver_earnings for select using (driver_id=auth.uid() or public.current_user_role()='admin');
create policy "messages ride participants" on public.messages for select using (exists(select 1 from public.rides r where r.id=ride_id and (r.passenger_id=auth.uid() or r.driver_id=auth.uid())));
create policy "participants send ride messages" on public.messages for insert with check (sender_id=auth.uid() and exists(select 1 from public.rides r where r.id=ride_id and (r.passenger_id=auth.uid() or r.driver_id=auth.uid())));
create policy "notifications own read" on public.notifications for select using (user_id=auth.uid());
create policy "ratings public read" on public.ratings for select using (true);
create policy "passenger rates own completed ride" on public.ratings for insert with check (passenger_id=auth.uid() and exists(select 1 from public.rides r where r.id=ride_id and r.passenger_id=auth.uid() and r.driver_id=ratings.driver_id and r.status='completed'));
create policy "complaints reporter or admin" on public.complaints for select using (reporter_id=auth.uid() or public.current_user_role()='admin');
create policy "complaints create own" on public.complaints for insert with check (reporter_id=auth.uid());
create policy "audit admin only" on public.admin_audit_logs for select using (public.current_user_role()='admin');
create policy "settings read" on public.app_settings for select using (true);

-- IMPORTANT: client-side direct ride writes are intentionally insufficient for accepting/starting/completing trips.
-- Those transitions must be implemented as SECURITY DEFINER RPCs with row locks and authorization checks.
