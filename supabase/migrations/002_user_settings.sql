-- ============================================================
-- Migration 002: User Settings
-- Run this in your Supabase SQL editor after 001_initial_schema.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS user_settings (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Excel sync URLs (one per data type, all optional)
  excel_wealth_url    TEXT,          -- URL for wealth entries Excel
  excel_etf_url       TEXT,          -- URL for ETF holdings Excel
  excel_transactions_url TEXT,       -- URL for transactions Excel

  -- Sync preferences
  auto_sync_enabled   BOOLEAN NOT NULL DEFAULT false,
  sync_frequency      VARCHAR(20) NOT NULL DEFAULT 'daily'
                        CHECK (sync_frequency IN ('hourly', 'daily', 'weekly')),
  last_sync_at        TIMESTAMPTZ,
  last_sync_status    VARCHAR(20) CHECK (last_sync_status IN ('success', 'error', 'running')),
  last_sync_message   TEXT,

  -- Display preferences
  default_currency    VARCHAR(3) NOT NULL DEFAULT 'EUR',
  display_name        TEXT,

  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own settings"
  ON user_settings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Auto-create settings row when a new user signs up
CREATE OR REPLACE FUNCTION create_user_settings()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_settings (user_id) VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_user_settings();

-- updated_at trigger
CREATE TRIGGER user_settings_updated_at
  BEFORE UPDATE ON user_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
