-- =============================================================
-- Migration 001: Initial standalone PostgreSQL schema
-- =============================================================

-- Enable UUID generation and pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================
-- ENUMS
-- =============================================================
CREATE TYPE user_role AS ENUM ('owner', 'agency', 'user');
CREATE TYPE event_category AS ENUM ('music', 'sports', 'business', 'technology', 'arts', 'food', 'health', 'education', 'other');
CREATE TYPE event_type AS ENUM ('physical', 'online', 'hybrid');
CREATE TYPE event_status AS ENUM ('draft', 'published', 'sold_out', 'ended', 'cancelled');
CREATE TYPE event_visibility AS ENUM ('public', 'private');
CREATE TYPE ticket_status AS ENUM ('active', 'used', 'cancelled', 'expired');
CREATE TYPE order_payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('card', 'mobile_money', 'bank_transfer');
CREATE TYPE plan_type AS ENUM ('starter', 'professional', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('trial', 'active', 'past_due', 'cancelled', 'expired', 'scheduled');
CREATE TYPE billing_cycle AS ENUM ('monthly', 'yearly');
CREATE TYPE payout_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE payout_method AS ENUM ('mobile_money', 'bank_transfer', 'check');
CREATE TYPE escrow_status AS ENUM ('held', 'released', 'refunded', 'paid_out');
CREATE TYPE payment_log_action AS ENUM ('initiated', 'verified', 'completed', 'failed', 'refunded', 'webhook_received');
CREATE TYPE team_role AS ENUM ('admin', 'finance', 'checkin');
CREATE TYPE team_member_status AS ENUM ('pending', 'active', 'inactive');
CREATE TYPE alert_type AS ENUM ('payment_failure', 'webhook_failure', 'payout_failure', 'subscription_expiry', 'gateway_health', 'email_failure');
CREATE TYPE alert_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE alert_status AS ENUM ('active', 'acknowledged', 'resolved');
CREATE TYPE email_status AS ENUM ('pending', 'sent', 'failed');
CREATE TYPE gateway_name AS ENUM ('flutterwave');
CREATE TYPE gateway_health_status AS ENUM ('healthy', 'degraded', 'down');
CREATE TYPE agency_payment_status AS ENUM ('pending', 'completed', 'failed');
CREATE TYPE agency_subscription_plan AS ENUM ('basic', 'premium', 'enterprise');

-- =============================================================
-- TABLE: users
-- =============================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role user_role NOT NULL DEFAULT 'user',
  phone TEXT,
  avatar TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  agency_details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_role ON users (role);
CREATE INDEX idx_users_created_at ON users (created_at DESC);

-- =============================================================
-- TABLE: events
-- =============================================================
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category event_category NOT NULL,
  event_type event_type NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  time TEXT NOT NULL,
  location JSONB NOT NULL DEFAULT '{}'::jsonb,
  organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  featured_image TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  ticket_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  status event_status NOT NULL DEFAULT 'draft',
  visibility event_visibility NOT NULL DEFAULT 'public',
  is_approved BOOLEAN NOT NULL DEFAULT false,
  tags TEXT[] NOT NULL DEFAULT '{}',
  analytics JSONB NOT NULL DEFAULT '{"views":0,"uniqueViews":0,"totalTicketsSold":0,"revenue":0}'::jsonb,
  audit_log JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_tickets INTEGER NOT NULL DEFAULT 0,
  sold_tickets INTEGER NOT NULL DEFAULT 0,
  revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_organizer_status ON events (organizer_id, status);
CREATE INDEX idx_events_date_visibility ON events (date, visibility);
CREATE INDEX idx_events_category_date ON events (category, date);
CREATE INDEX idx_events_status_visibility_date ON events (status, visibility, date);
CREATE INDEX idx_events_tags ON events USING GIN (tags);
CREATE INDEX idx_events_featured_date ON events (featured, date);
CREATE INDEX idx_events_created_at ON events (created_at DESC);
CREATE INDEX idx_events_location_city ON events ((location->>'city'));
CREATE INDEX idx_events_location_state ON events ((location->>'state'));

-- =============================================================
-- TABLE: orders
-- =============================================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  customer_info JSONB NOT NULL DEFAULT '{}'::jsonb,
  tickets JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12,2) NOT NULL,
  fees NUMERIC(12,2) NOT NULL,
  total NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  exchange_rate NUMERIC(12,6),
  payment_method payment_method NOT NULL,
  payment_status order_payment_status NOT NULL DEFAULT 'pending',
  payment_id TEXT,
  payment_gateway gateway_name NOT NULL DEFAULT 'flutterwave',
  status order_status NOT NULL DEFAULT 'pending',
  order_number TEXT NOT NULL UNIQUE,
  qr_codes JSONB NOT NULL DEFAULT '[]'::jsonb,
  refund_amount NUMERIC(12,2),
  refund_reason TEXT,
  refunded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_created ON orders (user_id, created_at DESC);
CREATE INDEX idx_orders_event_payment ON orders (event_id, payment_status);
CREATE INDEX idx_orders_payment_id ON orders (payment_id);
CREATE INDEX idx_orders_order_number ON orders (order_number);

-- =============================================================
-- TABLE: tickets
-- =============================================================
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  ticket_type TEXT NOT NULL,
  ticket_type_id TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  total_price NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  status ticket_status NOT NULL DEFAULT 'active',
  ticket_number TEXT NOT NULL UNIQUE,
  qr_code TEXT NOT NULL,
  qr_code_hash TEXT GENERATED ALWAYS AS (md5(qr_code)) STORED,
  check_in_data JSONB DEFAULT '{"checkedIn":false}'::jsonb,
  is_used BOOLEAN NOT NULL DEFAULT false,
  used_at TIMESTAMPTZ,
  payment_id TEXT,
  customer_info JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tickets_event_user ON tickets (event_id, user_id);
CREATE INDEX idx_tickets_ticket_number ON tickets (ticket_number);
CREATE INDEX idx_tickets_qr_code_hash ON tickets (qr_code_hash);
CREATE INDEX idx_tickets_status ON tickets (status);
CREATE INDEX idx_tickets_checkin ON tickets ((check_in_data->>'checkedIn'));
CREATE INDEX idx_tickets_checkin_time ON tickets ((check_in_data->>'checkInTime') DESC);
CREATE INDEX idx_tickets_order ON tickets (order_id);
CREATE INDEX idx_tickets_event_status ON tickets (event_id, status);
CREATE INDEX idx_tickets_is_used ON tickets (is_used);

-- =============================================================
-- TABLE: subscriptions
-- =============================================================
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan plan_type NOT NULL DEFAULT 'starter',
  status subscription_status NOT NULL DEFAULT 'active',
  billing_cycle billing_cycle NOT NULL DEFAULT 'monthly',
  amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'UGX',
  start_date TIMESTAMPTZ NOT NULL,
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  payment_method JSONB DEFAULT '{}'::jsonb,
  stripe_subscription_id TEXT,
  flutterwave_subscription_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_status ON subscriptions (user_id, status);
CREATE INDEX idx_subscriptions_period_end ON subscriptions (current_period_end);

-- =============================================================
-- TABLE: escrow_transactions
-- =============================================================
CREATE TABLE escrow_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gross_amount NUMERIC(12,2) NOT NULL,
  platform_commission NUMERIC(12,2) NOT NULL,
  platform_commission_rate NUMERIC(4,3) NOT NULL,
  payment_processing_fee NUMERIC(12,2) NOT NULL,
  net_amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  status escrow_status NOT NULL DEFAULT 'held',
  held_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  released_at TIMESTAMPTZ,
  paid_out_at TIMESTAMPTZ,
  payout_reference TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_escrow_order ON escrow_transactions (order_id);
CREATE INDEX idx_escrow_event_status ON escrow_transactions (event_id, status);
CREATE INDEX idx_escrow_organizer_status ON escrow_transactions (organizer_id, status);
CREATE INDEX idx_escrow_status_date ON escrow_transactions (status, event_date);
CREATE INDEX idx_escrow_payout_ref ON escrow_transactions (payout_reference);

-- =============================================================
-- TABLE: payouts
-- =============================================================
CREATE TABLE payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  escrow_transaction_ids UUID[] NOT NULL DEFAULT '{}',
  gross_amount NUMERIC(12,2) NOT NULL,
  total_commission NUMERIC(12,2) NOT NULL,
  total_processing_fees NUMERIC(12,2) NOT NULL,
  net_amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  payment_method payout_method NOT NULL,
  payment_details JSONB DEFAULT '{}'::jsonb,
  status payout_status NOT NULL DEFAULT 'pending',
  payout_reference TEXT,
  gateway_response JSONB DEFAULT '{}'::jsonb,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_attempt_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  failure_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payouts_organizer_created ON payouts (organizer_id, created_at DESC);
CREATE INDEX idx_payouts_event ON payouts (event_id);
CREATE INDEX idx_payouts_retry ON payouts (status, attempts);
CREATE INDEX idx_payouts_reference ON payouts (payout_reference);
CREATE INDEX idx_payouts_status_created ON payouts (status, created_at DESC);

-- =============================================================
-- TABLE: commission_reports
-- =============================================================
CREATE TABLE commission_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  total_gross_sales NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_commission NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_payouts NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_refunds NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_escrow_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
  commission_by_plan JSONB NOT NULL DEFAULT '{"starter":0,"professional":0,"enterprise":0}'::jsonb,
  commission_by_gateway JSONB NOT NULL DEFAULT '{"flutterwave":0}'::jsonb,
  total_processing_fees NUMERIC(12,2) NOT NULL DEFAULT 0,
  transaction_count INTEGER NOT NULL DEFAULT 0,
  organizer_count INTEGER NOT NULL DEFAULT 0,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  generated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_commission_period ON commission_reports (period_start, period_end);
CREATE INDEX idx_commission_generated_at ON commission_reports (generated_at DESC);
CREATE INDEX idx_commission_generated_by ON commission_reports (generated_by);

-- =============================================================
-- TABLE: payment_logs
-- =============================================================
CREATE TABLE payment_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  action payment_log_action NOT NULL,
  gateway gateway_name NOT NULL,
  reference TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  gateway_response JSONB DEFAULT '{}'::jsonb,
  error_message TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payment_logs_order ON payment_logs (order_id, created_at DESC);
CREATE INDEX idx_payment_logs_reference ON payment_logs (reference);
CREATE INDEX idx_payment_logs_action ON payment_logs (action, created_at DESC);
CREATE INDEX idx_payment_logs_gateway_status ON payment_logs (gateway, status);

-- =============================================================
-- TABLE: event_analytics
-- =============================================================
CREATE TABLE event_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metrics JSONB NOT NULL DEFAULT '{
    "views":0,
    "uniqueViews":0,
    "ticketsSold":0,
    "revenue":0,
    "conversionRate":0,
    "topTrafficSources":[],
    "demographicData":{"ageGroups":[],"locations":[]}
  }'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_event_analytics_event_date ON event_analytics (event_id, date DESC);
CREATE INDEX idx_event_analytics_event_created ON event_analytics (event_id, created_at DESC);
CREATE INDEX idx_event_analytics_date ON event_analytics (date DESC);
CREATE INDEX idx_event_analytics_event_date_asc ON event_analytics (event_id, date);

-- =============================================================
-- TABLE: audit_logs
-- =============================================================
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "timestamp" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action TEXT NOT NULL,
  user_id TEXT NOT NULL,
  ip TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  params JSONB DEFAULT '{}'::jsonb,
  body JSONB DEFAULT '{}'::jsonb,
  status_code INTEGER,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_timestamp ON audit_logs ("timestamp" DESC);
CREATE INDEX idx_audit_logs_user ON audit_logs (user_id, "timestamp" DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs (action, "timestamp" DESC);

-- =============================================================
-- TABLE: email_queue
-- =============================================================
CREATE TABLE email_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  template TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status email_status NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  last_attempt TIMESTAMPTZ,
  error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_email_queue_status ON email_queue (status, created_at DESC);
CREATE INDEX idx_email_queue_recipient ON email_queue (to_email, created_at DESC);

-- =============================================================
-- TABLE: gateway_health_checks
-- =============================================================
CREATE TABLE gateway_health_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gateway gateway_name NOT NULL,
  status gateway_health_status NOT NULL,
  response_time INTEGER NOT NULL,
  endpoint TEXT NOT NULL,
  status_code INTEGER,
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_health_gateway_checked ON gateway_health_checks (gateway, checked_at DESC);
CREATE INDEX idx_health_status_checked ON gateway_health_checks (status, checked_at DESC);

-- =============================================================
-- TABLE: system_alerts
-- =============================================================
CREATE TABLE system_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type alert_type NOT NULL,
  severity alert_severity NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  status alert_status NOT NULL DEFAULT 'active',
  acknowledged_by UUID REFERENCES users(id) ON DELETE SET NULL,
  acknowledged_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMPTZ,
  notifications_sent INTEGER NOT NULL DEFAULT 0,
  last_notification_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_alerts_type_status ON system_alerts (type, status, created_at DESC);
CREATE INDEX idx_alerts_severity_status ON system_alerts (severity, status);
CREATE INDEX idx_alerts_created_at ON system_alerts (created_at DESC);

-- =============================================================
-- TABLE: team_members
-- =============================================================
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role team_role NOT NULL,
  permissions TEXT[] NOT NULL DEFAULT '{}',
  status team_member_status NOT NULL DEFAULT 'pending',
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  joined_at TIMESTAMPTZ,
  invitation_token TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, user_id)
);

CREATE INDEX idx_team_event_status ON team_members (event_id, status);
CREATE INDEX idx_team_user_status ON team_members (user_id, status);
CREATE INDEX idx_team_invitation_token ON team_members (invitation_token);

-- =============================================================
-- UPDATED_AT TRIGGER FUNCTION
-- =============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
DO $$
DECLARE
  t TEXT;
BEGIN
  FOR t IN 
    SELECT table_name FROM information_schema.columns 
    WHERE column_name = 'updated_at' 
      AND table_schema = 'public'
      AND table_name NOT LIKE 'pg_%'
  LOOP
    EXECUTE format(
      'CREATE TRIGGER set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()',
      t
    );
  END LOOP;
END;
$$;
