-- ============================================================================
-- TOPON HAIR DRESSER — Migration 0004:
--   • Updated Exact Shop Address (Sim Fabrics Gate, Murapara, Rupgonj)
--   • Editable Hero & Studio Photos on business_settings
--   • Dynamic Gallery Items Table (editable via Upload or URL in Admin)
--   • Real Customer Reviews Table (public submit + admin moderation)
-- ============================================================================

-- 1. Add editable photo URL columns to business_settings
alter table public.business_settings
  add column if not exists hero_main_url text not null default '/images/hero-main.jpg',
  add column if not exists hero_craft_url text not null default '/images/hero-craft.jpg',
  add column if not exists studio_interior_url text not null default '/images/studio-interior.jpg';

-- Update exact real shop address
update public.business_settings
set address_line = 'Sim Fabrics Gate, Thakurbarir Tek, Murapara, Rupgonj, Narayanganj-1464',
    area_city = 'Murapara, Rupgonj, Narayanganj-1464, Bangladesh',
    parking_instructions = 'Easy roadside parking for motorcycles and cars right outside Sim Fabrics Gate, Thakurbarir Tek, Murapara.',
    updated_at = now()
where id = 1;

-- 2. Dynamic Gallery Items Table
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'haircut' check (category in ('haircut', 'beard', 'transformation', 'studio')),
  image_url text not null,
  barber_name text not null default 'Topon Roy',
  caption text not null default '',
  is_before_after boolean not null default false,
  before_note text,
  after_note text,
  aspect text not null default 'tall' check (aspect in ('tall', 'square', 'wide')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;
create policy "Public can view gallery items" on public.gallery_items for select using (true);
create policy "Admins manage gallery items" on public.gallery_items for all using (public.is_admin());

-- Seed initial gallery items if table is empty
insert into public.gallery_items (title, category, image_url, barber_name, caption, is_before_after, before_note, after_note, aspect, sort_order)
select * from (values
  ('Sculpted Textured Crop + Mid Drop Fade', 'transformation', '/images/service-fade.jpg', 'Topon Roy', 'Before: overgrown 6-week side bulk. After: crisp mid skin fade with clean matte top.', true, 'Heavy side bulk & uneven hairline', 'Seamless mid skin fade & crisp profile', 'tall', 1),
  ('Modern Men''s Studio Haircut', 'haircut', '/images/hero-main.jpg', 'Topon Roy', 'Clean, structured men''s cut designed to stay sharp for weeks with effortless styling.', false, null, null, 'tall', 2),
  ('Straight-Razor Shave & Beard Line-Up', 'beard', '/images/service-beard.jpg', 'Diponkar Roy', 'Before: unshaped beard growth. After: sharp cheek symmetry and smooth jawline shave.', true, 'Unstructured 3-week beard growth', 'Defined razor line-up & hot towel finish', 'square', 3),
  ('Men''s Barber Studio Craft & Atmosphere', 'studio', '/images/studio-interior.jpg', 'Topon Hair Dresser', 'Unhurried men''s grooming chairs with QR serial booking from 8:00 AM all day.', false, null, null, 'wide', 4),
  ('Botanical Hair Wash & Scalp Refresh', 'studio', '/images/service-wash.jpg', 'Topon Hair Dresser', 'Warm towel prep, clean basin care, and soothing post-cut wash for men.', false, null, null, 'tall', 5),
  ('Precision Scissor & Comb Detailing', 'haircut', '/images/hero-craft.jpg', 'Diponkar Roy', 'Hand-detailed scissor work for weightless movement and sharp everyday grooming.', false, null, null, 'square', 6)
) as v(title, category, image_url, barber_name, caption, is_before_after, before_note, after_note, aspect, sort_order)
where not exists (select 1 from public.gallery_items limit 1);

-- 3. Customer Reviews Table (Real Client Reviews)
create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  service_taken text not null default 'Haircut',
  barber_name text not null default 'Topon Roy',
  rating int not null default 5 check (rating between 1 and 5),
  quote text not null,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_reviews_approved on public.customer_reviews(is_approved, created_at desc);

alter table public.customer_reviews enable row level security;

create policy "Public can read approved reviews" on public.customer_reviews
  for select using (is_approved = true or public.is_admin());

create policy "Public can submit customer review" on public.customer_reviews
  for insert with check (
    char_length(trim(client_name)) >= 2
    and char_length(trim(quote)) >= 6
    and rating between 1 and 5
  );

create policy "Admins manage customer reviews" on public.customer_reviews
  for all using (public.is_admin());
