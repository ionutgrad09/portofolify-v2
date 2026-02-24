import type { CompoundInterestParams, CompoundInterestResult, TimeRange, WealthEntry } from '../types'

export const formatCurrency = (value: number, currency = 'EUR', compact = false): string => {
  if (compact && Math.abs(value) >= 1000) {
    const formatter = new Intl.NumberFormat('en-EU', {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    })
    return formatter.format(value)
  }
  return new Intl.NumberFormat('en-EU', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export const formatPercent = (value: number, decimals = 1): string =>
  `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`

export const calcChange = (current: number, previous: number) => {
  if (previous === 0) return { absolute: current, percent: 0 }
  const absolute = current - previous
  const percent = (absolute / Math.abs(previous)) * 100
  return { absolute, percent }
}

export const filterByTimeRange = (entries: WealthEntry[], range: TimeRange): WealthEntry[] => {
  if (range === 'ALL') return entries
  const now = new Date()
  const cutoff = new Date(now)
  switch (range) {
    case '1M': cutoff.setMonth(now.getMonth() - 1); break
    case '3M': cutoff.setMonth(now.getMonth() - 3); break
    case '6M': cutoff.setMonth(now.getMonth() - 6); break
    case '1Y': cutoff.setFullYear(now.getFullYear() - 1); break
    case '2Y': cutoff.setFullYear(now.getFullYear() - 2); break
  }
  return entries.filter(e => new Date(e.date) >= cutoff)
}

export const calculateCompoundInterest = (
  params: CompoundInterestParams
): CompoundInterestResult[] => {
  const { principal, monthlyContribution, annualRate, years, compoundingFrequency } = params
  const periodsPerYear = compoundingFrequency === 'monthly' ? 12 : compoundingFrequency === 'quarterly' ? 4 : 1
  const ratePerPeriod = annualRate / 100 / periodsPerYear
  const results: CompoundInterestResult[] = []
  let balance = principal
  let totalContributions = principal
  const contributionPerPeriod = monthlyContribution * (12 / periodsPerYear)

  for (let year = 1; year <= years; year++) {
    for (let period = 0; period < periodsPerYear; period++) {
      balance = balance * (1 + ratePerPeriod) + contributionPerPeriod
      totalContributions += contributionPerPeriod
    }
    results.push({
      year,
      balance: Math.round(balance),
      totalContributions: Math.round(totalContributions),
      totalInterest: Math.round(balance - totalContributions),
    })
  }
  return results
}

export const parseExcelWealthData = async (file: File): Promise<Omit<WealthEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>[]> => {
  const XLSX = await import('xlsx')
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)

  return rows.map((row) => ({
    date: String(row['date'] || row['Date'] || ''),
    total_wealth: Number(row['total_wealth'] || row['Total Wealth'] || 0),
    investments: Number(row['investments'] || row['Investments'] || 0),
    cash: Number(row['cash'] || row['Cash'] || 0),
    real_estate: Number(row['real_estate'] || row['Real Estate'] || 0),
    other_assets: Number(row['other_assets'] || row['Other Assets'] || 0),
    liabilities: Number(row['liabilities'] || row['Liabilities'] || 0),
    notes: String(row['notes'] || row['Notes'] || ''),
  }))
}

export const CHART_COLORS = {
  primary: '#6EE7B7',
  secondary: '#818CF8',
  accent: '#FBBF24',
  danger: '#F87171',
  investments: '#6EE7B7',
  cash: '#FBBF24',
  realEstate: '#A78BFA',
  other: '#60A5FA',
  liabilities: '#F87171',
}

export const WEALTH_CATEGORIES = [
  { key: 'investments', label: 'Investments', color: CHART_COLORS.investments },
  { key: 'cash', label: 'Cash', color: CHART_COLORS.cash },
  { key: 'real_estate', label: 'Real Estate', color: CHART_COLORS.realEstate },
  { key: 'other_assets', label: 'Other Assets', color: CHART_COLORS.other },
]

export const TRANSACTION_CATEGORIES = {
  income: ['Salary', 'Freelance', 'Dividends', 'Interest', 'Rental', 'Other Income'],
  expense: ['Housing', 'Food', 'Transport', 'Healthcare', 'Entertainment', 'Education', 'Utilities', 'Other'],
  investment: ['Stocks', 'ETFs', 'Crypto', 'Real Estate', 'Bonds', 'Other'],
  transfer: ['Bank Transfer', 'Cash Withdrawal', 'Savings'],
}
