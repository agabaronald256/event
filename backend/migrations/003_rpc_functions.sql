-- =============================================================
-- Migration 003: RPC Functions
-- PostgreSQL functions for aggregation pipelines
-- Called via supabase.rpc('function_name', params)
-- =============================================================

-- Sum escrow net amounts grouped by status
CREATE OR REPLACE FUNCTION sum_escrow_by_status(p_statuses TEXT[])
RETURNS TABLE(status TEXT, total NUMERIC) AS $$
BEGIN
  RETURN QUERY
  SELECT e.status::TEXT, SUM(e.net_amount)::NUMERIC
  FROM escrow_transactions e
  WHERE e.status = ANY(p_statuses::escrow_status[])
  GROUP BY e.status;
END;
$$ LANGUAGE plpgsql;

-- Sum escrow total by status (returns single total)
CREATE OR REPLACE FUNCTION sum_escrow_total(p_statuses TEXT[])
RETURNS NUMERIC AS $$
DECLARE
  total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(e.net_amount), 0) INTO total
  FROM escrow_transactions e
  WHERE e.status = ANY(p_statuses::escrow_status[]);
  RETURN total;
END;
$$ LANGUAGE plpgsql;

-- Sum payout amounts by status
CREATE OR REPLACE FUNCTION sum_payouts_by_status(p_statuses TEXT[])
RETURNS TABLE(status TEXT, total NUMERIC) AS $$
BEGIN
  RETURN QUERY
  SELECT p.status::TEXT, SUM(p.net_amount)::NUMERIC
  FROM payouts p
  WHERE p.status = ANY(p_statuses::payout_status[])
  GROUP BY p.status;
END;
$$ LANGUAGE plpgsql;

-- Sum payout amounts total by status
CREATE OR REPLACE FUNCTION sum_payouts_total(p_statuses TEXT[])
RETURNS NUMERIC AS $$
DECLARE
  total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(p.net_amount), 0) INTO total
  FROM payouts p
  WHERE p.status = ANY(p_statuses::payout_status[]);
  RETURN total;
END;
$$ LANGUAGE plpgsql;

-- Aggregate order revenue grouped by payment_status over date range
CREATE OR REPLACE FUNCTION sum_order_revenue(
  p_payment_status TEXT,
  p_start TIMESTAMPTZ,
  p_end TIMESTAMPTZ
)
RETURNS NUMERIC AS $$
DECLARE
  total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(o.total), 0) INTO total
  FROM orders o
  WHERE o.payment_status::TEXT = p_payment_status
    AND o.created_at >= p_start
    AND o.created_at <= p_end;
  RETURN total;
END;
$$ LANGUAGE plpgsql;

-- Count orders grouped by payment_status
CREATE OR REPLACE FUNCTION count_orders_by_status(
  p_payment_status TEXT,
  p_start TIMESTAMPTZ,
  p_end TIMESTAMPTZ
)
RETURNS BIGINT AS $$
DECLARE
  cnt BIGINT;
BEGIN
  SELECT COUNT(*) INTO cnt
  FROM orders o
  WHERE o.payment_status::TEXT = p_payment_status
    AND o.created_at >= p_start
    AND o.created_at <= p_end;
  RETURN cnt;
END;
$$ LANGUAGE plpgsql;

-- Group users by role
CREATE OR REPLACE FUNCTION group_users_by_role()
RETURNS TABLE(role TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT u.role::TEXT, COUNT(*)::BIGINT
  FROM users u
  GROUP BY u.role;
END;
$$ LANGUAGE plpgsql;

-- Group events by category
CREATE OR REPLACE FUNCTION group_events_by_category()
RETURNS TABLE(category TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT e.category::TEXT, COUNT(*)::BIGINT
  FROM events e
  GROUP BY e.category;
END;
$$ LANGUAGE plpgsql;

-- Group escrow transactions by status with totals
CREATE OR REPLACE FUNCTION group_escrow_by_status()
RETURNS TABLE(status TEXT, total_amount NUMERIC, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT e.status::TEXT, SUM(e.net_amount)::NUMERIC, COUNT(*)::BIGINT
  FROM escrow_transactions e
  GROUP BY e.status;
END;
$$ LANGUAGE plpgsql;

-- Top organizers by total revenue from escrow
CREATE OR REPLACE FUNCTION top_organizers_by_revenue(p_limit INTEGER DEFAULT 10)
RETURNS TABLE(
  organizer_id UUID,
  total_revenue NUMERIC,
  event_count BIGINT,
  transaction_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    e.organizer_id,
    SUM(e.net_amount)::NUMERIC AS total_revenue,
    COUNT(DISTINCT e.event_id)::BIGINT AS event_count,
    COUNT(*)::BIGINT AS transaction_count
  FROM escrow_transactions e
  WHERE e.status IN ('released', 'paid_out')
  GROUP BY e.organizer_id
  ORDER BY total_revenue DESC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- Payout counts by status in date range
CREATE OR REPLACE FUNCTION count_payouts_by_status(
  p_status TEXT,
  p_start TIMESTAMPTZ,
  p_end TIMESTAMPTZ
)
RETURNS BIGINT AS $$
DECLARE
  cnt BIGINT;
BEGIN
  SELECT COUNT(*) INTO cnt
  FROM payouts p
  WHERE p.status::TEXT = p_status
    AND p.created_at >= p_start
    AND p.created_at <= p_end;
  RETURN cnt;
END;
$$ LANGUAGE plpgsql;

-- Sum payout amounts by status in date range
CREATE OR REPLACE FUNCTION sum_payouts_by_status_range(
  p_status TEXT,
  p_start TIMESTAMPTZ,
  p_end TIMESTAMPTZ
)
RETURNS NUMERIC AS $$
DECLARE
  total NUMERIC;
BEGIN
  SELECT COALESCE(SUM(p.net_amount), 0) INTO total
  FROM payouts p
  WHERE p.status::TEXT = p_status
    AND p.created_at >= p_start
    AND p.created_at <= p_end;
  RETURN total;
END;
$$ LANGUAGE plpgsql;

-- Update event statuses to completed if past end date
CREATE OR REPLACE FUNCTION auto_complete_events()
RETURNS INTEGER AS $$
DECLARE
  affected INTEGER;
BEGIN
  UPDATE events
  SET status = 'ended',
      updated_at = NOW()
  WHERE status = 'published'
    AND (
      (end_date IS NOT NULL AND end_date < NOW())
      OR (end_date IS NULL AND date < NOW())
    );
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$ LANGUAGE plpgsql;
