-- Secure server-side ride operations. Fare uses geodesic distance, not road routing.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,full_name,phone,role) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),nullif(new.raw_user_meta_data->>'phone',''),'passenger') on conflict(id) do nothing;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.protect_profile_privileges() returns trigger language plpgsql set search_path=public as $$
begin
 if auth.uid() is not null and (new.role is distinct from old.role or new.is_active is distinct from old.is_active) then raise exception 'role and account activation are administrator managed'; end if;
 new.updated_at:=now(); return new;
end; $$;
drop trigger if exists protect_profile_privileges_trigger on public.profiles;
create trigger protect_profile_privileges_trigger before update on public.profiles for each row execute function public.protect_profile_privileges();

revoke update on public.drivers from anon,authenticated;
revoke insert,update,delete on public.rides,public.ride_offers,public.payments,public.driver_earnings,public.ride_locations from anon,authenticated;

create or replace function public.create_ride_request(p_city_id uuid,p_category public.ride_category,p_pickup_label text,p_destination_label text,p_pickup_lat double precision,p_pickup_lng double precision,p_destination_lat double precision,p_destination_lng double precision) returns uuid language plpgsql security definer set search_path=public,extensions as $$
declare v_user uuid:=auth.uid(); v_pickup geography(point,4326); v_destination geography(point,4326); v_distance integer; v_rule public.pricing_rules%rowtype; v_fare bigint; v_id uuid;
begin
 if v_user is null or not exists(select 1 from public.profiles where id=v_user and role='passenger' and is_active) then raise exception 'Active passenger authentication required'; end if;
 if length(trim(coalesce(p_pickup_label,''))) not between 2 and 180 or length(trim(coalesce(p_destination_label,''))) not between 2 and 180 then raise exception 'Invalid pickup or destination label'; end if;
 if p_pickup_lat is null or p_destination_lat is null or p_pickup_lng is null or p_destination_lng is null or p_pickup_lat not between -90 and 90 or p_destination_lat not between -90 and 90 or p_pickup_lng not between -180 and 180 or p_destination_lng not between -180 and 180 then raise exception 'Invalid coordinates'; end if;
 if not exists(select 1 from public.cities where id=p_city_id and is_active) then raise exception 'City is not served'; end if;
 select * into v_rule from public.pricing_rules where city_id=p_city_id and category=p_category and is_active order by version desc,updated_at desc limit 1;
 if not found then raise exception 'Pricing is not configured'; end if;
 v_pickup:=st_setsrid(st_makepoint(p_pickup_lng,p_pickup_lat),4326)::geography; v_destination:=st_setsrid(st_makepoint(p_destination_lng,p_destination_lat),4326)::geography;
 v_distance:=greatest(1,ceil(st_distance(v_pickup,v_destination))::integer); if v_distance>300000 then raise exception 'Trip exceeds supported distance'; end if;
 v_fare:=v_rule.base_fare_minor+ceil((v_distance::numeric/1000)*v_rule.per_km_minor)::bigint;
 insert into public.rides(passenger_id,city_id,category,pickup_label,destination_label,pickup,destination,estimated_distance_m,estimated_fare_minor,currency_code,pricing_version,status) values(v_user,p_city_id,p_category,trim(p_pickup_label),trim(p_destination_label),v_pickup,v_destination,v_distance,v_fare,v_rule.currency_code,v_rule.version,'searching') returning id into v_id;
 return v_id;
end; $$;
revoke all on function public.create_ride_request(uuid,public.ride_category,text,text,double precision,double precision,double precision,double precision) from public;
grant execute on function public.create_ride_request(uuid,public.ride_category,text,text,double precision,double precision,double precision,double precision) to authenticated;

create or replace function public.accept_ride_offer(p_offer_id uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare v_driver uuid:=auth.uid(); v_ride uuid; v_status public.ride_status;
begin
 if v_driver is null or not exists(select 1 from public.drivers d join public.profiles p on p.id=d.id where d.id=v_driver and d.is_approved and d.status='online' and p.role='driver' and p.is_active) then raise exception 'Approved online driver required'; end if;
 select ride_id into v_ride from public.ride_offers where id=p_offer_id and driver_id=v_driver and status='pending' and expires_at>now() for update;
 if v_ride is null then raise exception 'Offer unavailable or expired'; end if;
 select status into v_status from public.rides where id=v_ride for update; if v_status<>'searching' then raise exception 'Ride already assigned or closed'; end if;
 update public.rides set driver_id=v_driver,status='accepted',accepted_at=now() where id=v_ride and status='searching' and driver_id is null; if not found then raise exception 'Ride accepted by another driver'; end if;
 update public.ride_offers set status=case when id=p_offer_id then 'accepted' else 'expired' end,responded_at=now() where ride_id=v_ride and status='pending';
 update public.drivers set status='on_trip' where id=v_driver; return v_ride;
end; $$;
revoke all on function public.accept_ride_offer(uuid) from public; grant execute on function public.accept_ride_offer(uuid) to authenticated;

create or replace function public.cancel_own_ride(p_ride_id uuid,p_reason text default null) returns void language plpgsql security definer set search_path=public as $$
begin
 update public.rides set status='cancelled',cancelled_at=now(),cancellation_reason=left(coalesce(p_reason,''),300) where id=p_ride_id and passenger_id=auth.uid() and status='searching';
 if not found then raise exception 'Ride cannot be cancelled'; end if;
end; $$;
revoke all on function public.cancel_own_ride(uuid,text) from public; grant execute on function public.cancel_own_ride(uuid,text) to authenticated;

create or replace function public.advance_ride_status(p_ride_id uuid,p_next_status public.ride_status) returns void language plpgsql security definer set search_path=public as $$
declare v_ride public.rides%rowtype;
begin
 select * into v_ride from public.rides where id=p_ride_id for update; if not found or v_ride.driver_id<>auth.uid() then raise exception 'Assigned driver only'; end if;
 if v_ride.status='accepted' and p_next_status='arriving' then update public.rides set status='arriving' where id=p_ride_id;
 elsif v_ride.status='arriving' and p_next_status='in_progress' then update public.rides set status='in_progress',started_at=now() where id=p_ride_id;
 elsif v_ride.status='in_progress' and p_next_status='completed' then
  update public.rides set status='completed',completed_at=now(),final_fare_minor=estimated_fare_minor where id=p_ride_id;
  insert into public.payments(ride_id,amount_minor,currency_code,method,status) values(p_ride_id,v_ride.estimated_fare_minor,v_ride.currency_code,'cash','pending') on conflict(ride_id) do nothing;
  update public.drivers set status='online',completed_rides=completed_rides+1 where id=auth.uid();
 else raise exception 'Invalid ride transition'; end if;
end; $$;
revoke all on function public.advance_ride_status(uuid,public.ride_status) from public; grant execute on function public.advance_ride_status(uuid,public.ride_status) to authenticated;

create or replace function public.confirm_cash_payment(p_ride_id uuid) returns void language plpgsql security definer set search_path=public as $$
begin
 update public.payments p set status='paid',confirmed_by=auth.uid(),confirmed_at=now() from public.rides r where p.ride_id=p_ride_id and r.id=p.ride_id and r.driver_id=auth.uid() and r.status='completed' and p.method='cash' and p.status='pending';
 if not found then raise exception 'Cash payment cannot be confirmed'; end if;
end; $$;
revoke all on function public.confirm_cash_payment(uuid) from public; grant execute on function public.confirm_cash_payment(uuid) to authenticated;
