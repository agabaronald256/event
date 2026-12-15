-- PostgreSQL-only additions for the standalone API deployment.
-- Apply after 001_initial_schema.sql and 003_rpc_functions.sql.

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'admin';

ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal_ugx NUMERIC(12,2);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS fees_ugx NUMERIC(12,2);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS total_ugx NUMERIC(12,2);
UPDATE orders SET subtotal_ugx = subtotal WHERE subtotal_ugx IS NULL;
UPDATE orders SET fees_ugx = fees WHERE fees_ugx IS NULL;
UPDATE orders SET total_ugx = total WHERE total_ugx IS NULL;

CREATE TABLE IF NOT EXISTS user_credentials (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auth_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('password_reset', 'email_verification')),
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_tokens_user_purpose
  ON auth_tokens(user_id, purpose, expires_at);

CREATE TABLE IF NOT EXISTS ticket_reservations (
  order_id UUID PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ticket_items JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'released', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ticket_reservations_event_active
  ON ticket_reservations(event_id, expires_at) WHERE status = 'active';

CREATE UNIQUE INDEX IF NOT EXISTS idx_escrow_transactions_order
  ON escrow_transactions(order_id);

CREATE OR REPLACE FUNCTION get_earnings_by_event(p_organizer_id UUID)
RETURNS TABLE(
  event_id UUID,
  event_title TEXT,
  gross_amount NUMERIC,
  commission NUMERIC,
  processing_fees NUMERIC,
  net_amount NUMERIC,
  escrow_status TEXT,
  transaction_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT e.id,
         e.title,
         COALESCE(SUM(x.gross_amount), 0)::NUMERIC,
         COALESCE(SUM(x.platform_commission), 0)::NUMERIC,
         COALESCE(SUM(x.payment_processing_fee), 0)::NUMERIC,
         COALESCE(SUM(x.net_amount), 0)::NUMERIC,
         COALESCE(MIN(x.status::TEXT), 'none'),
         COUNT(x.id)::BIGINT
  FROM events e
  LEFT JOIN escrow_transactions x ON x.event_id = e.id
  WHERE e.organizer_id = p_organizer_id
  GROUP BY e.id, e.title
  ORDER BY e.title;
END;
$$ LANGUAGE plpgsql STABLE;
