/**
 * Netlify Function: sync-wealth-data
 *
 * Two invocation modes:
 *
 * 1. Manual trigger (POST from frontend):
 *    Body: { userId, wealthUrl?, etfUrl?, transactionsUrl? }
 *    → Uses the URLs provided in the POST body for that user.
 *
 * 2. Scheduled run (Netlify cron, set in netlify.toml):
 *    → Reads all users with auto_sync_enabled=true from user_settings
 *      and syncs each one using their stored URLs.
 *
 * Schedule config (netlify.toml):
 *   [functions."sync-wealth-data"]
 *     schedule = "0 0 * * *"
 *
 * Required env vars (Netlify dashboard only — NOT exposed to frontend):
 *   SUPABASE_URL         - project URL
 *   SUPABASE_SERVICE_KEY - service role key (full DB access)
 */

import type { Handler, HandlerEvent } from '@netlify/functions'

interface SyncRequestBody {
  userId?: string
  wealthUrl?: string | null
  etfUrl?: string | null
  transactionsUrl?: string | null
}

export const handler: Handler = async (event: HandlerEvent) => {
  const { createClient } = await import('@supabase/supabase-js')
  const XLSX = await import('xlsx')

  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return respond(500, { error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_KEY env vars on the server.' })
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  // ── Mode 1: Manual POST from a logged-in user ─────────────────────────────
  if (event.httpMethod === 'POST') {
    let body: SyncRequestBody = {}
    try { body = JSON.parse(event.body ?? '{}') } catch { /* ignore */ }

    const { userId, wealthUrl, etfUrl, transactionsUrl } = body
    if (!userId) return respond(400, { error: 'userId is required in the request body' })

    const results = await syncUser(supabase, XLSX, userId, { wealthUrl, etfUrl, transactionsUrl })

    await supabase.from('user_settings').update({
      last_sync_at: new Date().toISOString(),
      last_sync_status: results.hasError ? 'error' : 'success',
      last_sync_message: results.summary,
    }).eq('user_id', userId)

    return respond(results.hasError ? 207 : 200, {
      message: results.summary,
      details: results.details,
    })
  }

  // ── Mode 2: Scheduled run — process all auto-sync users ───────────────────
  const { data: allSettings, error: settingsErr } = await supabase
    .from('user_settings')
    .select('user_id, excel_wealth_url, excel_etf_url, excel_transactions_url')
    .eq('auto_sync_enabled', true)

  if (settingsErr) return respond(500, { error: settingsErr.message })
  if (!allSettings?.length) {
    return respond(200, { message: 'No users with auto-sync enabled', synced: 0 })
  }

  const summaries: string[] = []
  for (const row of allSettings) {
    try {
      const res = await syncUser(supabase, XLSX, row.user_id, {
        wealthUrl: row.excel_wealth_url,
        etfUrl: row.excel_etf_url,
        transactionsUrl: row.excel_transactions_url,
      })
      await supabase.from('user_settings').update({
        last_sync_at: new Date().toISOString(),
        last_sync_status: res.hasError ? 'error' : 'success',
        last_sync_message: res.summary,
      }).eq('user_id', row.user_id)
      summaries.push(`[${row.user_id.slice(0, 8)}] ${res.summary}`)
    } catch (e) {
      summaries.push(`[${row.user_id.slice(0, 8)}] ERROR: ${(e as Error).message}`)
    }
  }

  return respond(200, {
    message: `Scheduled sync complete for ${allSettings.length} user(s)`,
    summaries,
    timestamp: new Date().toISOString(),
  })
}

// ── Per-user sync orchestrator ────────────────────────────────────────────────
async function syncUser(
  supabase: ReturnType<typeof import('@supabase/supabase-js').createClient>,
  XLSX: typeof import('xlsx'),
  userId: string,
  urls: { wealthUrl?: string | null; etfUrl?: string | null; transactionsUrl?: string | null },
): Promise<{ summary: string; hasError: boolean; details: Record<string, unknown> }> {
  const details: Record<string, unknown> = {}
  let hasError = false
  const parts: string[] = []

  if (urls.wealthUrl) {
    try {
      const r = await syncSheet(supabase, XLSX, urls.wealthUrl, 'wealth_entries', userId, parseWealthRow, 'date')
      details.wealth = r
      parts.push(`Wealth: +${r.inserted} new, ${r.skipped} skipped`)
    } catch (e) {
      hasError = true
      details.wealth_error = (e as Error).message
      parts.push(`Wealth: FAILED (${(e as Error).message})`)
    }
  }

  if (urls.etfUrl) {
    try {
      const r = await syncSheet(supabase, XLSX, urls.etfUrl, 'etf_holdings', userId, parseEtfRow, null)
      details.etf = r
      parts.push(`ETF: +${r.inserted} rows`)
    } catch (e) {
      hasError = true
      details.etf_error = (e as Error).message
      parts.push(`ETF: FAILED (${(e as Error).message})`)
    }
  }

  if (urls.transactionsUrl) {
    try {
      const r = await syncSheet(supabase, XLSX, urls.transactionsUrl, 'transactions', userId, parseTxRow, null)
      details.transactions = r
      parts.push(`Tx: +${r.inserted} rows`)
    } catch (e) {
      hasError = true
      details.tx_error = (e as Error).message
      parts.push(`Tx: FAILED (${(e as Error).message})`)
    }
  }

  const summary = parts.length
    ? parts.join(' | ')
    : 'Nothing to sync — no URLs were configured'

  return { summary, hasError, details }
}

// ── Generic sheet-to-table sync ───────────────────────────────────────────────
async function syncSheet<T extends Record<string, unknown>>(
  supabase: ReturnType<typeof import('@supabase/supabase-js').createClient>,
  XLSX: typeof import('xlsx'),
  url: string,
  table: string,
  userId: string,
  parser: (row: Record<string, unknown>) => T | null,
  dedupeKey: string | null,       // field to use for duplicate checking (null = always insert)
): Promise<{ inserted: number; skipped: number }> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} fetching ${url}`)

  const buf = await res.arrayBuffer()
  const wb = XLSX.read(buf)
  const ws = wb.Sheets[wb.SheetNames[0]]
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws)

  const parsed = rawRows.map(parser).filter((r): r is T => r !== null)
  if (!parsed.length) return { inserted: 0, skipped: 0 }

  let toInsert = parsed

  if (dedupeKey) {
    const { data: existing } = await supabase
      .from(table)
      .select(dedupeKey)
      .eq('user_id', userId)
    const existingSet = new Set(
      (existing ?? []).map((r: Record<string, unknown>) => String(r[dedupeKey]))
    )
    toInsert = parsed.filter(r => !existingSet.has(String(r[dedupeKey] ?? '')))
  }

  if (!toInsert.length) return { inserted: 0, skipped: parsed.length }

  const { error } = await supabase
    .from(table)
    .insert(toInsert.map(r => ({ ...r, user_id: userId })))

  if (error) throw new Error(error.message)

  return { inserted: toInsert.length, skipped: parsed.length - toInsert.length }
}

// ── Row parsers ───────────────────────────────────────────────────────────────
function parseWealthRow(row: Record<string, unknown>) {
  const date = str(row, 'date', 'Date').trim()
  if (!date) return null
  return {
    date,
    total_wealth:  num(row, 'total_wealth', 'Total Wealth', 'TotalWealth'),
    investments:   num(row, 'investments', 'Investments'),
    cash:          num(row, 'cash', 'Cash'),
    real_estate:   num(row, 'real_estate', 'Real Estate', 'RealEstate'),
    other_assets:  num(row, 'other_assets', 'Other Assets', 'OtherAssets'),
    liabilities:   num(row, 'liabilities', 'Liabilities'),
    notes:         str(row, 'notes', 'Notes') || null,
  }
}

function parseEtfRow(row: Record<string, unknown>) {
  const ticker = str(row, 'ticker', 'Ticker').toUpperCase()
  if (!ticker) return null
  return {
    ticker,
    name:           str(row, 'name', 'Name') || ticker,
    shares:         num(row, 'shares', 'Shares'),
    avg_buy_price:  num(row, 'avg_buy_price', 'Avg Buy Price', 'AvgBuyPrice', 'avg_price'),
    current_price:  num(row, 'current_price', 'Current Price', 'CurrentPrice') || null,
    currency:       str(row, 'currency', 'Currency') || 'EUR',
  }
}

function parseTxRow(row: Record<string, unknown>) {
  const date = str(row, 'date', 'Date').trim()
  const amount = num(row, 'amount', 'Amount')
  if (!date || !amount) return null
  const rawType = str(row, 'type', 'Type').toLowerCase()
  const type = (['income', 'expense', 'investment', 'transfer'].includes(rawType) ? rawType : 'expense')
  return {
    date,
    type,
    category:    str(row, 'category', 'Category') || 'Other',
    amount,
    currency:    str(row, 'currency', 'Currency') || 'EUR',
    description: str(row, 'description', 'Description', 'notes', 'Notes') || null,
  }
}

// ── Tiny helpers ──────────────────────────────────────────────────────────────
function num(row: Record<string, unknown>, ...keys: string[]): number {
  for (const k of keys) if (row[k] !== undefined && row[k] !== '') return Number(row[k]) || 0
  return 0
}
function str(row: Record<string, unknown>, ...keys: string[]): string {
  for (const k of keys) if (row[k] !== undefined) return String(row[k]).trim()
  return ''
}
function respond(status: number, body: unknown) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}
