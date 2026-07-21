-- Re-enable Row-Level Security on all tables
-- This reverses migration 005_disable_rls.sql

-- Events table
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Orders table
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Tickets table
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- Payouts table
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;

-- Escrow transactions
ALTER TABLE escrow_transactions ENABLE ROW LEVEL SECURITY;

-- Basic policies (these can be refined per requirement)

-- Users: users can read/update their own data
CREATE POLICY users_self_access ON users
  FOR ALL USING (id = auth.uid());

-- Events: anyone can read published events, organizers manage their own
CREATE POLICY events_read_public ON events
  FOR SELECT USING (visibility = 'public' AND status = 'published');
CREATE POLICY events_organizer_all ON events
  FOR ALL USING (organizer_id = auth.uid());

-- Orders: users see their own, organizers see orders for their events
CREATE POLICY orders_self ON orders
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY orders_organizer ON orders
  FOR SELECT USING (event_id IN (SELECT id FROM events WHERE organizer_id = auth.uid()));

-- Tickets: users see their own tickets
CREATE POLICY tickets_self ON tickets
  FOR SELECT USING (user_id = auth.uid());

-- Payouts: organizers see their own payouts
CREATE POLICY payouts_self ON payouts
  FOR SELECT USING (organizer_id = auth.uid());
