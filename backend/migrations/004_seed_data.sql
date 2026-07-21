-- =============================================================
-- Migration 004: Seed Data
-- Creates missing public.users row for existing auth user
-- + sample events
-- =============================================================

-- Fix: Create public.users row if it was missed (trigger wasn't active)
INSERT INTO public.users (id, first_name, last_name, email, role, is_verified)
SELECT id, 'Mischief', 'Agaba', email, 'owner', true
FROM auth.users
WHERE email = 'mischiefagaba@gmail.com'
ON CONFLICT (id) DO UPDATE SET
  first_name = 'Mischief',
  last_name = 'Agaba',
  role = 'owner';

-- Sample Events
WITH admin AS (
  SELECT id FROM public.users WHERE email = 'mischiefagaba@gmail.com' LIMIT 1
)
INSERT INTO events (
  title, description, category, event_type, date, end_date, time,
  location, organizer_id, featured_image, images, ticket_types,
  status, visibility, tags, featured
)
SELECT
  v.title, v.description, v.category, v.event_type, v.date, v.end_date, v.time,
  v.location, (SELECT id FROM admin), v.featured_image, v.images, v.ticket_types,
  v.status, v.visibility, v.tags, v.featured
FROM (VALUES
  (
    'Afro Nation Uganda 2026',
    'East Africa''s biggest Afrobeat festival featuring top continental artists.',
    'music'::event_category,
    'physical'::event_type,
    '2026-08-15 16:00:00+03'::timestamptz,
    '2026-08-16 04:00:00+03'::timestamptz,
    '4:00 PM',
    '{"venue":"Kololo Independence Grounds","city":"Kampala","country":"Uganda","address":"Kololo Airstrip"}'::jsonb,
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800',
    '["https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800"]'::jsonb,
    '[{"name":"Regular","price":50000,"quantity":500,"description":"General admission"},{"name":"VIP","price":150000,"quantity":100,"description":"VIP lounge access"},{"name":"VVIP","price":350000,"quantity":30,"description":"All-access pass"}]'::jsonb,
    'published'::event_status,
    'public'::event_visibility,
    ARRAY['afrobeat','festival','kampala','music'],
    true
  ),
  (
    'Tech Summit Kampala 2026',
    'Uganda''s premier technology conference for developers, entrepreneurs, and innovators.',
    'technology'::event_category,
    'hybrid'::event_type,
    '2026-09-20 08:00:00+03'::timestamptz,
    '2026-09-21 18:00:00+03'::timestamptz,
    '8:00 AM',
    '{"venue":"Speke Resort Munyonyo","city":"Kampala","country":"Uganda","address":"Munyonyo"}'::jsonb,
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    '["https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800"]'::jsonb,
    '[{"name":"Standard","price":100000,"quantity":300,"description":"Full access"},{"name":"Student","price":30000,"quantity":100,"description":"Valid student ID required"},{"name":"Virtual","price":15000,"quantity":500,"description":"Online access only"}]'::jsonb,
    'published'::event_status,
    'public'::event_visibility,
    ARRAY['tech','conference','kampala','innovation'],
    false
  ),
  (
    'Kampala Community Clean-Up',
    'A free community event to clean up and beautify Kampala city parks.',
    'other'::event_category,
    'physical'::event_type,
    '2026-07-10 07:00:00+03'::timestamptz,
    '2026-07-10 12:00:00+03'::timestamptz,
    '7:00 AM',
    '{"venue":"Centenary Park","city":"Kampala","country":"Uganda","address":"Centenary Park, Kampala Road"}'::jsonb,
    'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800',
    '["https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800"]'::jsonb,
    '[{"name":"Free","price":0,"quantity":200,"description":"Free participation"}]'::jsonb,
    'published'::event_status,
    'public'::event_visibility,
    ARRAY['community','free','kampala','cleanup'],
    false
  )
) AS v(title, description, category, event_type, date, end_date, time, location, featured_image, images, ticket_types, status, visibility, tags, featured)
WHERE EXISTS (SELECT 1 FROM admin);
