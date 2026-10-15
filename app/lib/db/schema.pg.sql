-- Postgres schema (migration 001) mirroring the SQLite schema in lib/core.mjs.
-- NOT applied anywhere. For Supabase/Postgres later, after the user approves a hosted DB.
CREATE TABLE IF NOT EXISTS users(id BIGSERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, pw_hash TEXT NOT NULL, brand TEXT NOT NULL DEFAULT 'Your business', is_admin BOOLEAN NOT NULL DEFAULT false, plan TEXT NOT NULL DEFAULT 'starter' CHECK (plan IN ('pilot','starter','growth')), paused BOOLEAN NOT NULL DEFAULT false, pause_reason TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS waitlist(id BIGSERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS invoices(id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, debtor_name TEXT NOT NULL, debtor_email TEXT NOT NULL, debtor_tz TEXT NOT NULL DEFAULT 'UTC', invoice_no TEXT NOT NULL, amount NUMERIC(14,2) NOT NULL CHECK (amount > 0), currency CHAR(3) NOT NULL, due_date DATE NOT NULL, status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','paid','replied','promised')), optout_token TEXT NOT NULL UNIQUE, promised_date DATE, paid_date DATE, prev_status TEXT, prev_promised_date DATE, is_baseline BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ DEFAULT now(), UNIQUE(user_id, invoice_no));
CREATE TABLE IF NOT EXISTS reminders(id BIGSERIAL PRIMARY KEY, invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE, stage INT NOT NULL, scheduled_date DATE NOT NULL, status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','sent','skipped')), subject TEXT NOT NULL, body TEXT NOT NULL, note TEXT, approved_at DATE, sent_at DATE, UNIQUE(invoice_id, stage));
CREATE TABLE IF NOT EXISTS outbox(id BIGSERIAL PRIMARY KEY, reminder_id BIGINT REFERENCES reminders(id), user_id BIGINT REFERENCES users(id), kind TEXT NOT NULL DEFAULT 'reminder', to_email TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, sent_at DATE NOT NULL);
CREATE TABLE IF NOT EXISTS optouts(user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, debtor_email TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY(user_id, debtor_email));
CREATE TABLE IF NOT EXISTS health_log(id BIGSERIAL PRIMARY KEY, ok BOOLEAN NOT NULL, detail TEXT, checked_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS events(id BIGSERIAL PRIMARY KEY, client_id BIGINT REFERENCES users(id) ON DELETE SET NULL, type TEXT NOT NULL, props JSONB NOT NULL DEFAULT '{}', utm_source TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX IF NOT EXISTS events_type_time ON events(type, created_at);
CREATE INDEX IF NOT EXISTS invoices_user_status ON invoices(user_id, status);
CREATE INDEX IF NOT EXISTS outbox_user_to ON outbox(user_id, to_email, sent_at);
CREATE TABLE IF NOT EXISTS password_resets(token_hash TEXT PRIMARY KEY, user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TIMESTAMPTZ NOT NULL, used_at TIMESTAMPTZ);
CREATE TABLE IF NOT EXISTS alerts(id BIGSERIAL PRIMARY KEY, kind TEXT NOT NULL, detail TEXT, resolved_at TIMESTAMPTZ, created_at TIMESTAMPTZ DEFAULT now());

-- ===== Row-level security, per client =====
-- The app connects as role chaseless_app (NOT a superuser, no BYPASSRLS) and runs, per request/transaction:
--   SELECT set_config('app.client_id', '<users.id>', true);
-- Admin/cron jobs connect as chaseless_admin (BYPASSRLS). On Supabase, swap app.current_client_id() for a lookup on auth.uid().
CREATE OR REPLACE FUNCTION app_current_client_id() RETURNS BIGINT LANGUAGE sql STABLE AS
$$ SELECT NULLIF(current_setting('app.client_id', true), '')::bigint $$;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;      ALTER TABLE users FORCE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;   ALTER TABLE sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;   ALTER TABLE invoices FORCE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;  ALTER TABLE reminders FORCE ROW LEVEL SECURITY;
ALTER TABLE outbox ENABLE ROW LEVEL SECURITY;     ALTER TABLE outbox FORCE ROW LEVEL SECURITY;
ALTER TABLE optouts ENABLE ROW LEVEL SECURITY;    ALTER TABLE optouts FORCE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;     ALTER TABLE events FORCE ROW LEVEL SECURITY;
ALTER TABLE password_resets ENABLE ROW LEVEL SECURITY; ALTER TABLE password_resets FORCE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;     ALTER TABLE alerts FORCE ROW LEVEL SECURITY;      -- no policy: admin role only
ALTER TABLE health_log ENABLE ROW LEVEL SECURITY; ALTER TABLE health_log FORCE ROW LEVEL SECURITY;  -- no policy: admin role only
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;   ALTER TABLE waitlist FORCE ROW LEVEL SECURITY;
-- password_resets: no policy for the app role (reset flow runs as admin role).

DROP POLICY IF EXISTS own_user ON users;       CREATE POLICY own_user ON users USING (id = app_current_client_id()) WITH CHECK (id = app_current_client_id());
DROP POLICY IF EXISTS own_sessions ON sessions; CREATE POLICY own_sessions ON sessions USING (user_id = app_current_client_id()) WITH CHECK (user_id = app_current_client_id());
DROP POLICY IF EXISTS own_invoices ON invoices; CREATE POLICY own_invoices ON invoices USING (user_id = app_current_client_id()) WITH CHECK (user_id = app_current_client_id());
DROP POLICY IF EXISTS own_reminders ON reminders; CREATE POLICY own_reminders ON reminders
  USING (EXISTS (SELECT 1 FROM invoices i WHERE i.id = reminders.invoice_id AND i.user_id = app_current_client_id()))
  WITH CHECK (EXISTS (SELECT 1 FROM invoices i WHERE i.id = reminders.invoice_id AND i.user_id = app_current_client_id()));
DROP POLICY IF EXISTS own_outbox ON outbox;     CREATE POLICY own_outbox ON outbox USING (user_id = app_current_client_id()) WITH CHECK (user_id = app_current_client_id());
DROP POLICY IF EXISTS own_optouts ON optouts;   CREATE POLICY own_optouts ON optouts USING (user_id = app_current_client_id()) WITH CHECK (user_id = app_current_client_id());
DROP POLICY IF EXISTS own_events ON events;     CREATE POLICY own_events ON events USING (client_id = app_current_client_id()) WITH CHECK (client_id = app_current_client_id());
DROP POLICY IF EXISTS anon_waitlist_insert ON waitlist; CREATE POLICY anon_waitlist_insert ON waitlist FOR INSERT WITH CHECK (true);

CREATE TABLE IF NOT EXISTS suppression(email_hash TEXT PRIMARY KEY, created_at TIMESTAMPTZ DEFAULT now()); -- global, hashed, survives account deletion; admin role only
ALTER TABLE suppression ENABLE ROW LEVEL SECURITY; ALTER TABLE suppression FORCE ROW LEVEL SECURITY;
