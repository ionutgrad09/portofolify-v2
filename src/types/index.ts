export interface WealthEntry {
  id: string
  user_id: string
  date: string
  total_wealth: number
  investments: number
  cash: number
  real_estate: number
  other_assets: number
  liabilities: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface EtfHolding {
  id: string
  user_id: string
  ticker: string
  name: string
  shares: number
  avg_buy_price: number
  current_price?: number
  currency: string
  last_updated?: string
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  date: string
  type: 'income' | 'expense' | 'investment' | 'transfer'
  category: string
  amount: number
  currency: string
  description?: string
  created_at: string
}

export interface Goal {
  id: string
  user_id: string
  title: string
  target_amount: number
  current_amount: number
  target_date?: string
  category: string
  created_at: string
}

export interface CompoundInterestParams {
  principal: number
  monthlyContribution: number
  annualRate: number
  years: number
  compoundingFrequency: 'monthly' | 'quarterly' | 'annually'
}

export interface CompoundInterestResult {
  year: number
  balance: number
  totalContributions: number
  totalInterest: number
}

export interface UserSettings {
  id: string
  user_id: string
  excel_wealth_url: string | null
  excel_etf_url: string | null
  excel_transactions_url: string | null
  auto_sync_enabled: boolean
  sync_frequency: 'hourly' | 'daily' | 'weekly'
  last_sync_at: string | null
  last_sync_status: 'success' | 'error' | 'running' | null
  last_sync_message: string | null
  default_currency: string
  display_name: string | null
  created_at: string
  updated_at: string
}

export type TimeRange = '1M' | '3M' | '6M' | '1Y' | '2Y' | 'ALL'

export type Currency = 'USD' | 'EUR' | 'RON' | 'GBP'
