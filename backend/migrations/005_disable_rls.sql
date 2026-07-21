-- =============================================================
-- Migration 005: Disable RLS on monitoring/admin tables
-- These tables are only accessed via the backend (service_role key),
-- so RLS is unnecessary and causes errors.
-- =============================================================

ALTER TABLE gateway_health_checks DISABLE ROW LEVEL SECURITY;
ALTER TABLE system_alerts DISABLE ROW LEVEL SECURITY;
ALTER TABLE email_queue DISABLE ROW LEVEL SECURITY;
ALTER TABLE payment_logs DISABLE ROW LEVEL SECURITY;
