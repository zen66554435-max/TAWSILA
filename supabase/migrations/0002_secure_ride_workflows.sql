-- TAWSiLA production foundation: trusted profile provisioning and atomic ride lifecycle.
-- Apply only to the dedicated TAWSiLA Supabase project after reviewing environment settings.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    'passenger'::public.user_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Prevent privilege escalation through profile updates.
drop policy if exists "profiles update self nonprivileged" on public.profiles;
create policy "profiles update own safe fields" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (
  id = (select auth.uid())
  and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  and is_active = (select p.is_active from public.profiles p where p.id = (select auth.uid()))
);

-- Do not permit clients to mutate ride state, driver approval/status, fare, or payments directly.
drop policy if exists "passenger creates own ride" on public.rides;
drop policy if exists "driver update own limited row" on public.drivers;
drop policy if exists "vehicles insert own" on public.vehicles;
drop policy if exists "documents insert own" on public.driver_documents;

create policy "drivers update own location only via rpc" on public.drivers
for update to authenticated using (false) with check (false);
create policy "vehicles insert through reviewed workflow" on public.vehicles
for insert to authenticated with check (false);
create policy "documents insert through signed upload workflow" on public.driver_documents
for insert to authenticated with check (false);

create or replace function public.create_ride_request(
  p_city_id uuid,
  p_category public.ride_category,
  p_pickup_label text,
  p_destination_label text,
  p_pickup_lat double precision,
  p_pickup_lng double precision,
  p_destination_lat double precision,
  p_destination_lng double precision
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_distance_m integer;
  v_fare bigint;
  v_version integer;
  v_currency text;
  v_ride_id uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from public.profiles p where p.id=v_user and p.role='passenger'::public.user_role and p.is_active) then raise exception 'Active passenger account required'; end if;
  if p_category not in ('economy','comfort','family','premium','delivery') then
    raise exception 'Unsupported ride category';
  end if;
  if length(trim(coalesce(p_pickup_label,''))) not between 2 and 240
     or length(trim(coalesce(p_destination_label,''))) not between 2 and 240 then
    raise exception 'Pickup and destination labels are required';
  end if;
  if p_pickup_lat is null or p_destination_lat is null or p_pickup_lng is null or p_destination_lng is null
     or p_pickup_lat not between -90 and 90 or p_destination_lat not between -90 and 90
     or p_pickup_lng not between -180 and 180 or p_destination_lng not between -180 and 180 then
    raise exception 'Invalid coordinates';
  end if;
  if not exists (select 1 from public.cities c where c.id=p_city_id and c.is_active) then
    raise exception 'City is not currently served';
  end if;
  select greatest(1, ceil(public.st_distance(
    public.st_setsrid(public.st_makepoint(p_pickup_lng,p_pickup_lat),4326)::geography,
    public.st_setsrid(public.st_makepoint(p_destination_lng,p_destination_lat),4326)::geography
  )))::integer into v_distance_m;
  if v_distance_m > 300000 then raise exception 'Trip exceeds supported distance'; end if;
  select (base_fare_minor + ceil((v_distance_m::numeric/1000) * per_km_minor))::bigint,
         version, currency_code
    into v_fare, v_version, v_currency
    from public.pricing_rules
   where city_id=p_city_id and category=p_category and is_active
   order by version desc, updated_at desc
   limit 1;
  if v_fare is null then raise exception 'Pricing is not configured for this city and ride type'; end if;
  if v_fare < 0 or v_fare > 100000000000 then raise exception 'Calculated fare is outside supported range'; end if;
  insert into public.rides(
    passenger_id,city_id,category,status,pickup_label,destination_label,
    pickup,destination,estimated_distance_m,estimated_fare_minor,currency_code,pricing_version
  ) values (
    v_user,p_city_id,p_category,'searching',trim(p_pickup_label),trim(p_destination_label),
    public.st_setsrid(public.st_makepoint(p_pickup_lng,p_pickup_lat),4326)::geography,
    public.st_setsrid(public.st_makepoint(p_destination_lng,p_destination_lat),4326)::geography,
    v_distance_m,v_fare,v_currency,v_version
  ) returning id into v_ride_id;
  return v_ride_id;
end;
$$;

create or replace function public.accept_ride(p_ride_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_driver uuid := auth.uid(); v_status public.ride_status;
begin
  if v_driver is null then raise exception 'Authentication required'; end if;
  if not exists (
    select 1 from public.drivers d join public.profiles p on p.id=d.id
    where d.id=v_driver and d.is_approved and d.status='online' and p.is_active and p.role='driver'
  ) then raise exception 'Driver is not approved and online'; end if;
  select status into v_status from public.rides where id=p_ride_id for update;
  if not found or v_status <> 'searching' then raise exception 'Ride is no longer available'; end if;
  update public.rides set driver_id=v_driver,status='accepted',accepted_at=now()
   where id=p_ride_id and status='searching';
  if not found then raise exception 'Ride was accepted by another driver'; end if;
  update public.drivers set status='on_trip' where id=v_driver;
end;
$$;

create or replace function public.set_ride_progress(p_ride_id uuid, p_action text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_ride public.rides%rowtype;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_ride from public.rides where id=p_ride_id for update;
  if not found or v_ride.driver_id <> v_user then raise exception 'Ride not found for this driver'; end if;
  if p_action='start' and v_ride.status='accepted' then
    update public.rides set status='in_progress',started_at=now() where id=p_ride_id;
  elsif p_action='complete' and v_ride.status='in_progress' then
    update public.rides set status='completed',completed_at=now(),final_fare_minor=estimated_fare_minor where id=p_ride_id;
    update public.drivers set status='online',completed_rides=completed_rides+1 where id=v_user;
    insert into public.payments(ride_id,amount_minor,currency_code,method,status)
    values(p_ride_id,v_ride.estimated_fare_minor,v_ride.currency_code,'cash','pending')
    on conflict (ride_id) do nothing;
  else
    raise exception 'Invalid ride state transition';
  end if;
end;
$$;

create or replace function public.cancel_ride(p_ride_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_ride public.rides%rowtype;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_ride from public.rides where id=p_ride_id for update;
  if not found or (v_ride.passenger_id <> v_user and v_ride.driver_id <> v_user) then
    raise exception 'Ride not found for this user';
  end if;
  if v_ride.status not in ('searching','accepted','arriving') then raise exception 'Ride can no longer be cancelled'; end if;
  update public.rides set status='cancelled',cancelled_at=now(),
    cancellation_reason=left(coalesce(p_reason,'Cancelled by participant'),240)
   where id=p_ride_id;
  if v_ride.driver_id is not null then
    update public.drivers set status='online' where id=v_ride.driver_id and status='on_trip';
  end if;
end;
$$;

create or replace function public.confirm_cash_payment(p_ride_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_ride public.rides%rowtype;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select * into v_ride from public.rides where id=p_ride_id for update;
  if not found or v_ride.driver_id <> v_user or v_ride.status <> 'completed' then
    raise exception 'Only the assigned driver can confirm cash for a completed ride';
  end if;
  update public.payments set status='paid',confirmed_by=v_user,confirmed_at=now()
   where ride_id=p_ride_id and method='cash' and status='pending';
  if not found then raise exception 'Cash payment is not awaiting confirmation'; end if;
end;
$$;

revoke all on function public.create_ride_request(uuid,public.ride_category,text,text,double precision,double precision,double precision,double precision) from public, anon;
revoke all on function public.accept_ride(uuid) from public, anon;
revoke all on function public.set_ride_progress(uuid,text) from public, anon;
revoke all on function public.cancel_ride(uuid,text) from public, anon;
revoke all on function public.confirm_cash_payment(uuid) from public, anon;
grant execute on function public.create_ride_request(uuid,public.ride_category,text,text,double precision,double precision,double precision,double precision) to authenticated;
grant execute on function public.accept_ride(uuid) to authenticated;
grant execute on function public.set_ride_progress(uuid,text) to authenticated;
grant execute on function public.cancel_ride(uuid,text) to authenticated;
grant execute on function public.confirm_cash_payment(uuid) to authenticated;
