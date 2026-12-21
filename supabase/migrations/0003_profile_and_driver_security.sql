-- Correct profile self-update authorization and enforce immutable privilege fields.
create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role or new.is_active is distinct from old.is_active then
    if not exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'::public.user_role
    ) then
      raise exception 'Role and account activation are managed by administrators';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_guard_privileges on public.profiles;
create trigger profiles_guard_privileges
before update on public.profiles
for each row execute function public.guard_profile_privileges();

drop policy if exists "profiles update own safe fields" on public.profiles;
create policy "profiles update own fields" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Driver applications are created through a trusted function; clients cannot set approval flags.
create or replace function public.submit_driver_application(
  p_make text,
  p_model text,
  p_year integer,
  p_color text,
  p_plate text,
  p_category public.ride_category,
  p_seats smallint default 4
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if length(trim(coalesce(p_make,''))) not between 1 and 80
     or length(trim(coalesce(p_model,''))) not between 1 and 80
     or length(trim(coalesce(p_color,''))) not between 1 and 40
     or length(trim(coalesce(p_plate,''))) not between 2 and 32 then
    raise exception 'Vehicle information is incomplete';
  end if;
  if p_year not between 1980 and extract(year from now())::integer + 1
     or p_seats not between 1 and 12 then
    raise exception 'Vehicle year or seat count is invalid';
  end if;
  if p_category not in ('economy','comfort','family','premium') then
    raise exception 'Unsupported driver vehicle category';
  end if;
  insert into public.profiles(id,role) values(v_user,'driver')
  on conflict(id) do update set role='driver'
  where public.profiles.role='passenger';
  if not exists(select 1 from public.profiles where id=v_user and role='driver') then
    raise exception 'This account cannot submit a driver application';
  end if;
  insert into public.drivers(id,status,is_approved) values(v_user,'pending',false)
  on conflict(id) do nothing;
  insert into public.vehicles(driver_id,category,make,model,model_year,color,plate_number,seats,is_approved)
  values(v_user,p_category,trim(p_make),trim(p_model),p_year,trim(p_color),upper(trim(p_plate)),p_seats,false);
end;
$$;

create or replace function public.set_driver_availability(p_online boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  update public.drivers d
     set status = case when p_online then 'online'::public.driver_status else 'offline'::public.driver_status end
   where d.id=v_user and d.is_approved and d.status in ('online','offline');
  if not found then raise exception 'Driver is not approved or is currently on a trip'; end if;
end;
$$;

create or replace function public.update_driver_location(p_lat double precision,p_lng double precision)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'Invalid coordinates';
  end if;
  update public.drivers
     set last_location=st_setsrid(st_makepoint(p_lng,p_lat),4326)::geography,
         last_location_at=now()
   where id=v_user and is_approved and status in ('online','on_trip');
  if not found then raise exception 'Driver is not approved or not available'; end if;
end;
$$;

revoke all on function public.submit_driver_application(text,text,integer,text,text,public.ride_category,smallint) from public,anon;
revoke all on function public.set_driver_availability(boolean) from public,anon;
revoke all on function public.update_driver_location(double precision,double precision) from public,anon;
grant execute on function public.submit_driver_application(text,text,integer,text,text,public.ride_category,smallint) to authenticated;
grant execute on function public.set_driver_availability(boolean) to authenticated;
grant execute on function public.update_driver_location(double precision,double precision) to authenticated;
