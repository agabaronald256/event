-- Align database categories with the labels used throughout event discovery.
DO $$
DECLARE
  mapping RECORD;
BEGIN
  FOR mapping IN
    SELECT * FROM (VALUES
      ('music', 'Music'),
      ('sports', 'Sports'),
      ('business', 'Business'),
      ('technology', 'Technology'),
      ('arts', 'Arts & Culture'),
      ('food', 'Food & Drink'),
      ('health', 'Health & Wellness'),
      ('education', 'Education'),
      ('other', 'Other')
    ) AS category_map(old_value, new_value)
  LOOP
    IF EXISTS (
      SELECT 1 FROM pg_enum e
      JOIN pg_type t ON t.oid = e.enumtypid
      WHERE t.typname = 'event_category' AND e.enumlabel = mapping.old_value
    ) AND NOT EXISTS (
      SELECT 1 FROM pg_enum e
      JOIN pg_type t ON t.oid = e.enumtypid
      WHERE t.typname = 'event_category' AND e.enumlabel = mapping.new_value
    ) THEN
      EXECUTE format('ALTER TYPE event_category RENAME VALUE %L TO %L', mapping.old_value, mapping.new_value);
    END IF;
  END LOOP;
END $$;

ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Community';
ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Nightlife';
ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Fashion';
ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Film & Media';
ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Charity';
ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Religion';
ALTER TYPE event_category ADD VALUE IF NOT EXISTS 'Family';
