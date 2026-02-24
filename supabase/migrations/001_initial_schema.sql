-- ============================================================
-- Wealthify Database Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable RLS (Row Level Security) for all tables

-- ── Wealth Entries ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wealth_entries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  total_wealth   NUMERIC(15,2) NOT NULL DEFAULT 0,
  investments    NUMERIC(15,2) NOT NULL DEFAULT 0,
  cash           NUMERIC(15,2) NOT NULL DEFAULT 0,
  real_estate    NUMERIC(15,2) NOT NULL DEFAULT 0,
  other_assets   NUMERIC(15,2) NOT NULL DEFAULT 0,
  liabilities    NUMERIC(15,2) NOT NULL DEFAULT 0,
  notes          TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

ALTER TABLE wealth_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own wealth entries"
  ON wealth_entries FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── ETF Holdings ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS etf_holdings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ticker          VARCHAR(20) NOT NULL,
  name            TEXT NOT NULL,
  shares          NUMERIC(15,6) NOT NULL DEFAULT 0,
  avg_buy_price   NUMERIC(15,4) NOT NULL DEFAULT 0,
  current_price   NUMERIC(15,4),
  currency        VARCHAR(3) NOT NULL DEFAULT 'EUR',
  last_updated    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE etf_holdings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own ETF holdings"
  ON etf_holdings FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Transactions ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  type        VARCHAR(20) NOT NULL CHECK (type IN ('income','expense','investment','transfer')),
  category    VARCHAR(100) NOT NULL,
  amount      NUMERIC(15,2) NOT NULL,
  currency    VARCHAR(3) NOT NULL DEFAULT 'EUR',
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own transactions"
  ON transactions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Goals ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS goals (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  target_amount   NUMERIC(15,2) NOT NULL,
  current_amount  NUMERIC(15,2) NOT NULL DEFAULT 0,
  target_date     DATE,
  category        VARCHAR(100) NOT NULL DEFAULT 'Other',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own goals"
  ON goals FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── Indexes ───────────────────────────────────────────────────
CREATE INDEX idx_wealth_entries_user_date ON wealth_entries(user_id, date);
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date DESC);
CREATE INDEX idx_etf_holdings_user ON etf_holdings(user_id);

-- ── Updated_at trigger ────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER wealth_entries_updated_at
  BEFORE UPDATE ON wealth_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
