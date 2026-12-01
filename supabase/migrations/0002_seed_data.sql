-- ============================================================================
-- TOPON HAIR DRESSER — Initial Seed Data
-- Run after 0001_initial_schema.sql
-- ============================================================================

insert into public.business_settings (
  id, shop_name, tagline, address_line, area_city, latitude, longitude,
  google_maps_url, shop_photo_maps_url, google_maps_embed_url,
  phone, whatsapp, facebook_url, opening_time, closing_time,
  weekly_off_days, booking_advance_days, buffer_minutes, slot_interval_minutes,
  show_public_prices, years_of_experience
) values (
  1,
  'TOPON HAIR DRESSER',
  'Urban Barber Studio & Grooming Atelier',
  'Sim Fabrics Gate, Thakurbarir Tek, Murapara, Rupgonj, Narayanganj-1464',
  'Murapara, Rupgonj, Narayanganj-1464, Bangladesh',
  23.788501,
  90.536156,
  'https://maps.app.goo.gl/ksBhgSgB8GVcbyWPA',
  'https://maps.app.goo.gl/RbyRR5dVmJVJZZ7U6',
  'https://maps.google.com/maps?q=23.788501,90.536156&t=&z=17&ie=UTF8&iwloc=&output=embed',
  '+8801727890037',
  '+8801727890037',
  'https://www.facebook.com/apon.roy.5',
  '08:00',
  '22:00',
  '{0}', -- Sunday OFF
  14,
  5,
  30,
  false,
  8
) on conflict (id) do nothing;

-- Seed Barbers (Topon Roy & Diponkar Roy — Sunday OFF)
insert into public.barbers (name, slug, role, speciality, experience_years, bio, photo_url, working_days, start_time, end_time, is_active)
values
  (
    'Topon Roy',
    'topon-roy',
    'Founder & Master Barber',
    'Precision Haircuts, Classic & Modern Styling, Clean Shave',
    8,
    'Founder of Topon Hair Dresser. Dedicated to sharp everyday cuts, balanced fade geometry, and comfortable straight-razor shaves with attentive care.',
    '/images/barber-topon.jpg',
    '{1,2,3,4,5,6}',
    '08:00',
    '22:00',
    true
  ),
  (
    'Diponkar Roy',
    'diponkar-roy',
    'Senior Barber',
    'Skin Fades, Haircuts & Razor Beard Shaving',
    4,
    'Skilled barber specializing in clean fades, crisp line-ups, and smooth beard shaves tailored to each client''s daily style.',
    '/images/barber-diponkar.jpg',
    '{1,2,3,4,5,6}',
    '08:00',
    '22:00',
    true
  )
on conflict (slug) do nothing;

-- Seed Core Men's Slot Booking Services (Haircut, Shave, Haircut & Shave) + Men's Studio Showcase Services
insert into public.services (name, slug, category, description, duration_minutes, price_bdt, image_url, tag, is_booking_option, is_active, sort_order)
values
  ('Haircut', 'haircut', 'haircut', 'Precision classic, modern, or fade men''s haircut tailored cleanly to your head shape and everyday style.', 30, 0, '/images/hero-main.jpg', 'Slot Booking', true, true, 1),
  ('Shave', 'shave', 'shave', 'Smooth straight-razor clean shave or sharp men''s beard trim with soothing hot towel finish.', 20, 0, '/images/service-beard.jpg', 'Slot Booking', true, true, 2),
  ('Haircut & Shave', 'haircut-shave', 'combo', 'Complete men''s grooming session combining a precision haircut with a clean straight-razor shave or beard trim.', 45, 0, '/images/hero-craft.jpg', 'Combo Slot', true, true, 3),
  ('Skin Fade', 'skin-fade', 'fade', 'Seamless zero-gap graduation with razor-crisp temple geometry and clean crown blending.', 35, 0, '/images/service-fade.jpg', 'Men''s Fade', false, true, 4),
  ('Beard Styling', 'beard-styling', 'beard', 'Sculpted men''s beard contouring, hot towel prep, and crisp cheek & neckline razor definition.', 25, 0, '/images/service-beard.jpg', 'Beard Craft', false, true, 5),
  ('Hair Wash & Scalp Care', 'hair-wash', 'treatment', 'Refreshing men''s scalp cleanse and relaxing head massage to leave hair crisp and revitalized.', 20, 0, '/images/service-wash.jpg', 'Men''s Care', false, true, 6)
on conflict (slug) do nothing;

-- NOTE: After creating your first admin account in Supabase Auth (Authentication -> Users),
-- run the statement below (replacing YOUR_AUTH_USER_UUID and EMAIL) to grant Admin Dashboard access:
--
-- insert into public.admin_users (user_id, email, role)
-- values ('YOUR_AUTH_USER_UUID', 'your-admin-email@example.com', 'owner');
