-- ============================================================================
-- TOPON HAIR DRESSER — Production PostgreSQL Schema & Serial Booking Engine
-- Target: Supabase (PostgreSQL 15+)
-- Features:
--   • Role-based Admin Access Control (RBAC via admin_users + is_admin())
--   • Database-level double-booking prevention (GiST Exclusion Constraint)
--   • Transactional atomic booking & automatic serial generation (TOPON-YYYY-NNNN)
--   • Row Level Security protecting customer PII on all tables
--   • Secure customer lookup, cancellation, and rescheduling RPCs
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- 1. Appointment Status Enum
do $$
begin
  if not exists (select 1 from pg_type where typname = 'appointment_status') then
    create type public.appointment_status as enum (
      'pending',
      'confirmed',
      'in_progress',
      'completed',
      'cancelled',
      'no_show'
    );
  end if;
end $$;

-- 2. Admin RBAC Table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin' check (role in ('owner', 'admin', 'manager')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 3. Business Settings (Singleton)
create table if not exists public.business_settings (
  id int primary key default 1 check (id = 1),
  shop_name text not null default 'TOPON HAIR DRESSER',
  tagline text not null default 'Urban Barber Studio & Grooming Atelier',
  logo_url text,
  address_line text not null default 'Nabagram, Rupganj, Narayanganj 1461',
  area_city text not null default 'Narayanganj, Dhaka Division, Bangladesh',
  latitude double precision not null default 23.788501,
  longitude double precision not null default 90.536156,
  google_maps_url text not null default 'https://maps.app.goo.gl/ksBhgSgB8GVcbyWPA',
  shop_photo_maps_url text not null default 'https://maps.app.goo.gl/RbyRR5dVmJVJZZ7U6',
  google_maps_embed_url text not null default 'https://maps.google.com/maps?q=23.788501,90.536156&t=&z=17&ie=UTF8&iwloc=&output=embed',
  phone text not null default '+8801727890037',
  whatsapp text not null default '+8801727890037',
  facebook_url text not null default 'https://www.facebook.com/apon.roy.5',
  opening_time time not null default '08:00',
  closing_time time not null default '22:00',
  break_start time,
  break_end time,
  -- 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  weekly_off_days int[] not null default '{0}',
  booking_advance_days int not null default 14 check (booking_advance_days between 1 and 90),
  buffer_minutes int not null default 5 check (buffer_minutes between 0 and 60),
  slot_interval_minutes int not null default 30 check (slot_interval_minutes in (15, 20, 30, 45, 60)),
  cancellation_notice_hours int not null default 2 check (cancellation_notice_hours between 0 and 48),
  show_public_prices boolean not null default false,
  cancellation_policy text not null default 'Free cancellation or rescheduling up to 2 hours before your reserved serial slot.',
  parking_instructions text not null default 'Convenient roadside parking right outside Topon Hair Dresser in Nabagram, Rupganj.',
  years_of_experience int not null default 8,
  verified_google_rating numeric(2,1) check (verified_google_rating is null or (verified_google_rating >= 1.0 and verified_google_rating <= 5.0)),
  verified_google_review_count int check (verified_google_review_count is null or verified_google_review_count >= 0),
  updated_at timestamptz not null default now()
);

-- 4. Services Table
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null default 'haircut' check (category in ('haircut', 'shave', 'fade', 'beard', 'color', 'treatment', 'combo')),
  description text not null default '',
  duration_minutes int not null default 30 check (duration_minutes between 10 and 240),
  price_bdt int not null default 0 check (price_bdt >= 0),
  image_url text not null default '/images/hero-main.jpg',
  tag text,
  is_booking_option boolean not null default true,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Barbers Table
create table if not exists public.barbers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  role text not null default 'Barber',
  speciality text not null default 'Haircut & Shave',
  experience_years int not null default 1 check (experience_years >= 0),
  bio text not null default '',
  photo_url text not null default '/images/barber-topon.jpg',
  -- 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
  working_days int[] not null default '{1,2,3,4,5,6}',
  start_time time not null default '08:00',
  end_time time not null default '22:00',
  break_start time,
  break_end time,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Holidays / Special Closed Dates
create table if not exists public.holidays (
  id uuid primary key default gen_random_uuid(),
  holiday_date date not null unique,
  title text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- 7. Booking Reference Sequence
create sequence if not exists public.booking_reference_seq start 1;

-- 8. Appointments Table with Database-Level Anti-Double-Booking Exclusion Constraint
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  serial_number int not null check (serial_number > 0),
  barber_id uuid not null references public.barbers(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  customer_name text not null,
  customer_phone text not null,
  customer_phone_normalized text not null,
  customer_email text,
  appointment_date date not null,
  start_minute int not null check (start_minute >= 0 and start_minute < 1440),
  end_minute int not null check (end_minute > start_minute and end_minute <= 1440),
  buffer_minutes int not null default 5 check (buffer_minutes >= 0),
  duration_minutes int not null check (duration_minutes > 0),
  price_bdt int not null default 0 check (price_bdt >= 0),
  status public.appointment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Prevents two active appointments for the same barber from overlapping in time (including buffer)
  constraint no_overlapping_barber_appointments exclude using gist (
    barber_id with =,
    appointment_date with =,
    int4range(start_minute, end_minute + buffer_minutes, '[)') with &&
  ) where (status not in ('cancelled', 'no_show'))
);

create index if not exists idx_appointments_date_barber on public.appointments(appointment_date, barber_id);
create index if not exists idx_appointments_ref_phone on public.appointments(booking_reference, customer_phone_normalized);
create index if not exists idx_appointments_status on public.appointments(status);

-- Helper: Normalize phone digits for secure comparison
create or replace function public.normalize_phone(raw text)
returns text
language sql
immutable
as $$
  select right(regexp_replace(coalesce(raw, ''), '[^0-9]', '', 'g'), 10);
$$;

-- Helper: Public Occupied Slots (returns NO customer PII!)
create or replace function public.get_occupied_slots(
  p_date date,
  p_barber_id uuid default null
)
returns table (
  barber_id uuid,
  start_minute int,
  end_minute int,
  buffer_minutes int
)
language sql
stable
security definer
set search_path = public
as $$
  select a.barber_id, a.start_minute, a.end_minute, a.buffer_minutes
  from public.appointments a
  where a.appointment_date = p_date
    and a.status not in ('cancelled', 'no_show')
    and (p_barber_id is null or a.barber_id = p_barber_id);
$$;

-- Atomic Conflict-Free Booking RPC
create or replace function public.create_booking_atomic(
  p_service_id uuid,
  p_barber_id uuid, -- NULL means "Any Available Barber"
  p_appointment_date date,
  p_start_minute int,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings public.business_settings%rowtype;
  v_service public.services%rowtype;
  v_barber public.barbers%rowtype;
  v_dow int;
  v_end_minute int;
  v_buffer int;
  v_serial int;
  v_seq bigint;
  v_ref text;
  v_new_id uuid;
  v_norm_phone text;
begin
  select * into v_settings from public.business_settings where id = 1;
  if not found then
    raise exception 'Studio settings not initialized';
  end if;

  -- Validate advance booking window & not in past
  if p_appointment_date < current_date then
    raise exception 'Cannot book an appointment in the past';
  end if;
  if p_appointment_date > (current_date + v_settings.booking_advance_days) then
    raise exception 'Selected date exceeds maximum advance booking window (% days)', v_settings.booking_advance_days;
  end if;

  -- Check weekly off days (0 = Sunday)
  v_dow := extract(dow from p_appointment_date)::int;
  if v_dow = any(v_settings.weekly_off_days) then
    raise exception 'Studio is closed on this weekly off day';
  end if;

  -- Check holidays
  if exists (select 1 from public.holidays where holiday_date = p_appointment_date) then
    raise exception 'Studio is closed on this holiday';
  end if;

  -- Validate service
  select * into v_service from public.services where id = p_service_id and is_active = true;
  if not found then
    raise exception 'Selected service is unavailable';
  end if;

  v_buffer := coalesce(v_settings.buffer_minutes, 5);
  v_end_minute := p_start_minute + v_service.duration_minutes;

  -- Choose specific barber or first available active barber
  if p_barber_id is not null then
    select * into v_barber
    from public.barbers
    where id = p_barber_id and is_active = true
    for update;

    if not found then
      raise exception 'Selected barber is unavailable';
    end if;

    if not (v_dow = any(v_barber.working_days)) then
      raise exception 'Selected barber does not work on this day';
    end if;

    if p_start_minute < (extract(hour from v_barber.start_time)::int * 60 + extract(minute from v_barber.start_time)::int)
       or v_end_minute > (extract(hour from v_barber.end_time)::int * 60 + extract(minute from v_barber.end_time)::int) then
      raise exception 'Selected time is outside the barber working hours';
    end if;
  else
    select b.* into v_barber
    from public.barbers b
    where b.is_active = true
      and v_dow = any(b.working_days)
      and p_start_minute >= (extract(hour from b.start_time)::int * 60 + extract(minute from b.start_time)::int)
      and v_end_minute <= (extract(hour from b.end_time)::int * 60 + extract(minute from b.end_time)::int)
      and not exists (
        select 1 from public.appointments a
        where a.barber_id = b.id
          and a.appointment_date = p_appointment_date
          and a.status not in ('cancelled', 'no_show')
          and int4range(a.start_minute, a.end_minute + a.buffer_minutes, '[)')
              && int4range(p_start_minute, v_end_minute + v_buffer, '[)')
      )
    order by (
      select count(*) from public.appointments a2
      where a2.barber_id = b.id
        and a2.appointment_date = p_appointment_date
        and a2.status not in ('cancelled', 'no_show')
    ) asc
    limit 1
    for update;

    if not found then
      raise exception 'No barbers are available for the selected time slot';
    end if;
  end if;

  -- Compute daily serial for this barber & date
  select coalesce(max(serial_number), 0) + 1 into v_serial
  from public.appointments
  where appointment_date = p_appointment_date
    and barber_id = v_barber.id;

  v_seq := nextval('public.booking_reference_seq');
  v_ref := 'TOPON-' || extract(year from p_appointment_date)::int || '-' || lpad(v_seq::text, 4, '0');
  v_norm_phone := public.normalize_phone(p_customer_phone);

  insert into public.appointments (
    booking_reference,
    serial_number,
    barber_id,
    service_id,
    customer_name,
    customer_phone,
    customer_phone_normalized,
    customer_email,
    appointment_date,
    start_minute,
    end_minute,
    buffer_minutes,
    duration_minutes,
    price_bdt,
    status,
    notes
  ) values (
    v_ref,
    v_serial,
    v_barber.id,
    v_service.id,
    trim(p_customer_name),
    trim(p_customer_phone),
    v_norm_phone,
    nullif(trim(coalesce(p_customer_email, '')), ''),
    p_appointment_date,
    p_start_minute,
    v_end_minute,
    v_buffer,
    v_service.duration_minutes,
    v_service.price_bdt,
    'pending',
    nullif(trim(coalesce(p_notes, '')), '')
  )
  returning id into v_new_id;

  return jsonb_build_object(
    'id', v_new_id,
    'booking_reference', v_ref,
    'serial_number', v_serial,
    'barber_id', v_barber.id,
    'barber_name', v_barber.name,
    'service_id', v_service.id,
    'service_name', v_service.name,
    'appointment_date', p_appointment_date,
    'start_minute', p_start_minute,
    'end_minute', v_end_minute,
    'duration_minutes', v_service.duration_minutes,
    'status', 'pending'
  );
exception
  when exclusion_violation then
    raise exception 'This time slot was just booked by another customer. Please choose another available slot.';
end;
$$;

-- Secure Customer Booking Lookup (requires BOTH Booking ID and Phone)
create or replace function public.lookup_customer_booking(
  p_booking_reference text,
  p_customer_phone text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  select jsonb_build_object(
    'id', a.id,
    'booking_reference', a.booking_reference,
    'serial_number', a.serial_number,
    'customer_name', a.customer_name,
    'customer_phone', a.customer_phone,
    'customer_email', a.customer_email,
    'appointment_date', a.appointment_date,
    'start_minute', a.start_minute,
    'end_minute', a.end_minute,
    'duration_minutes', a.duration_minutes,
    'status', a.status,
    'notes', a.notes,
    'barber_id', b.id,
    'barber_name', b.name,
    'service_id', s.id,
    'service_name', s.name,
    'created_at', a.created_at
  )
  into v_result
  from public.appointments a
  join public.barbers b on b.id = a.barber_id
  join public.services s on s.id = a.service_id
  where upper(trim(a.booking_reference)) = upper(trim(p_booking_reference))
    and a.customer_phone_normalized = public.normalize_phone(p_customer_phone)
  limit 1;

  return v_result;
end;
$$;

-- Secure Customer Cancellation RPC
create or replace function public.cancel_customer_booking(
  p_booking_reference text,
  p_customer_phone text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_appt public.appointments%rowtype;
begin
  select * into v_appt
  from public.appointments
  where upper(trim(booking_reference)) = upper(trim(p_booking_reference))
    and customer_phone_normalized = public.normalize_phone(p_customer_phone)
  for update;

  if not found then
    raise exception 'Booking not found with the provided Booking ID and Phone Number';
  end if;

  if v_appt.status in ('completed', 'cancelled', 'no_show') then
    raise exception 'Appointment cannot be cancelled in its current status (%)', v_appt.status;
  end if;

  update public.appointments
  set status = 'cancelled', updated_at = now()
  where id = v_appt.id;

  return jsonb_build_object('booking_reference', v_appt.booking_reference, 'status', 'cancelled');
end;
$$;

-- Secure Customer Reschedule RPC
create or replace function public.reschedule_customer_booking(
  p_booking_reference text,
  p_customer_phone text,
  p_new_date date,
  p_new_start_minute int
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_appt public.appointments%rowtype;
  v_settings public.business_settings%rowtype;
  v_dow int;
  v_new_serial int;
begin
  select * into v_settings from public.business_settings where id = 1;
  select * into v_appt
  from public.appointments
  where upper(trim(booking_reference)) = upper(trim(p_booking_reference))
    and customer_phone_normalized = public.normalize_phone(p_customer_phone)
  for update;

  if not found then
    raise exception 'Booking not found';
  end if;

  if v_appt.status not in ('pending', 'confirmed') then
    raise exception 'Only pending or confirmed bookings can be rescheduled';
  end if;

  v_dow := extract(dow from p_new_date)::int;
  if v_dow = any(v_settings.weekly_off_days) or exists (select 1 from public.holidays where holiday_date = p_new_date) then
    raise exception 'Studio is closed on the chosen date';
  end if;

  select coalesce(max(serial_number), 0) + 1 into v_new_serial
  from public.appointments
  where appointment_date = p_new_date and barber_id = v_appt.barber_id and id <> v_appt.id;

  update public.appointments
  set appointment_date = p_new_date,
      start_minute = p_new_start_minute,
      end_minute = p_new_start_minute + v_appt.duration_minutes,
      serial_number = v_new_serial,
      status = 'pending',
      updated_at = now()
  where id = v_appt.id;

  return jsonb_build_object(
    'booking_reference', v_appt.booking_reference,
    'appointment_date', p_new_date,
    'start_minute', p_new_start_minute,
    'serial_number', v_new_serial,
    'status', 'pending'
  );
exception
  when exclusion_violation then
    raise exception 'The new slot conflicts with another booking. Please pick a different time.';
end;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.admin_users enable row level security;
alter table public.business_settings enable row level security;
alter table public.services enable row level security;
alter table public.barbers enable row level security;
alter table public.holidays enable row level security;
alter table public.appointments enable row level security;

-- Public read access for non-PII catalog & schedule data
create policy "Public can read business settings" on public.business_settings for select using (true);
create policy "Admin can update business settings" on public.business_settings for all using (public.is_admin());

create policy "Public can read active services" on public.services for select using (is_active = true or public.is_admin());
create policy "Admin can manage services" on public.services for all using (public.is_admin());

create policy "Public can read active barbers" on public.barbers for select using (is_active = true or public.is_admin());
create policy "Admin can manage barbers" on public.barbers for all using (public.is_admin());

create policy "Public can read holidays" on public.holidays for select using (true);
create policy "Admin can manage holidays" on public.holidays for all using (public.is_admin());

-- Strict privacy on appointments: NO direct public select/update/delete; public interacts only via RPCs
create policy "Admins have full access to appointments" on public.appointments for all using (public.is_admin());
create policy "Admins can view admin_users" on public.admin_users for select using (auth.uid() = user_id or public.is_admin());

-- Grant execute permissions on public RPCs
grant execute on function public.get_occupied_slots(date, uuid) to anon, authenticated;
grant execute on function public.create_booking_atomic(uuid, uuid, date, int, text, text, text, text) to anon, authenticated;
grant execute on function public.lookup_customer_booking(text, text) to anon, authenticated;
grant execute on function public.cancel_customer_booking(text, text) to anon, authenticated;
grant execute on function public.reschedule_customer_booking(text, text, date, int) to anon, authenticated;

-- Storage Bucket for Barber & Service Photos
insert into storage.buckets (id, name, public)
values ('studio-media', 'studio-media', true)
on conflict (id) do nothing;

create policy "Public can view studio media" on storage.objects
for select using (bucket_id = 'studio-media');

create policy "Admins can upload studio media" on storage.objects
for insert with check (bucket_id = 'studio-media' and public.is_admin());

create policy "Admins can update studio media" on storage.objects
for update using (bucket_id = 'studio-media' and public.is_admin());

create policy "Admins can delete studio media" on storage.objects
for delete using (bucket_id = 'studio-media' and public.is_admin());
