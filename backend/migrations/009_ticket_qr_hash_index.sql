-- QR payloads are large data URLs, so indexing them directly can exceed
-- PostgreSQL's B-tree entry size limit. Index a fixed-size digest instead.
ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_qr_code_key;
DROP INDEX IF EXISTS idx_tickets_qr_code;
ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS qr_code_hash TEXT GENERATED ALWAYS AS (md5(qr_code)) STORED;
CREATE INDEX IF NOT EXISTS idx_tickets_qr_code_hash ON tickets (qr_code_hash);
