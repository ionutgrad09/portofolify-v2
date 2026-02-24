import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { WealthEntry, EtfHolding, Transaction, Goal, UserSettings } from '../types'
import { useAuth } from '../context/AuthContext'

// ── Wealth Entries ──────────────────────────────────────────────────────────
export const useWealthEntries = () => {
  const { user } = useAuth()
  const [entries, setEntries] = useState<WealthEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEntries = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('wealth_entries')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true })
    if (error) setError(error.message)
    else setEntries(data as WealthEntry[])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  const addEntry = async (entry: Omit<WealthEntry, 'id' | 'created_at' | 'updated_at'>) => {
    const { error } = await supabase.from('wealth_entries').insert(entry)
    if (!error) fetchEntries()
    return { error }
  }

  const updateEntry = async (id: string, updates: Partial<WealthEntry>) => {
    const { error } = await supabase.from('wealth_entries').update(updates).eq('id', id)
    if (!error) fetchEntries()
    return { error }
  }

  const deleteEntry = async (id: string) => {
    const { error } = await supabase.from('wealth_entries').delete().eq('id', id)
    if (!error) fetchEntries()
    return { error }
  }

  return { entries, loading, error, addEntry, updateEntry, deleteEntry, refetch: fetchEntries }
}

// ── ETF Holdings ────────────────────────────────────────────────────────────
export const useEtfHoldings = () => {
  const { user } = useAuth()
  const [holdings, setHoldings] = useState<EtfHolding[]>([])
  const [loading, setLoading] = useState(true)

  const fetchHoldings = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('etf_holdings')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setHoldings(data as EtfHolding[] || [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchHoldings() }, [fetchHoldings])

  const addHolding = async (holding: Omit<EtfHolding, 'id' | 'created_at'>) => {
    const { error } = await supabase.from('etf_holdings').insert(holding)
    if (!error) fetchHoldings()
    return { error }
  }

  const updateHolding = async (id: string, updates: Partial<EtfHolding>) => {
    const { error } = await supabase.from('etf_holdings').update(updates).eq('id', id)
    if (!error) fetchHoldings()
    return { error }
  }

  const deleteHolding = async (id: string) => {
    const { error } = await supabase.from('etf_holdings').delete().eq('id', id)
    if (!error) fetchHoldings()
    return { error }
  }

  return { holdings, loading, addHolding, updateHolding, deleteHolding, refetch: fetchHoldings }
}

// ── Transactions ─────────────────────────────────────────────────────────────
export const useTransactions = () => {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTransactions = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(200)
    setTransactions(data as Transaction[] || [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchTransactions() }, [fetchTransactions])

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'created_at'>) => {
    const { error } = await supabase.from('transactions').insert(tx)
    if (!error) fetchTransactions()
    return { error }
  }

  const deleteTransaction = async (id: string) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (!error) fetchTransactions()
    return { error }
  }

  return { transactions, loading, addTransaction, deleteTransaction, refetch: fetchTransactions }
}

// ── Goals ────────────────────────────────────────────────────────────────────
export const useGoals = () => {
  const { user } = useAuth()
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGoals = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setGoals(data as Goal[] || [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchGoals() }, [fetchGoals])

  const addGoal = async (goal: Omit<Goal, 'id' | 'created_at'>) => {
    const { error } = await supabase.from('goals').insert(goal)
    if (!error) fetchGoals()
    return { error }
  }

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    const { error } = await supabase.from('goals').update(updates).eq('id', id)
    if (!error) fetchGoals()
    return { error }
  }

  const deleteGoal = async (id: string) => {
    const { error } = await supabase.from('goals').delete().eq('id', id)
    if (!error) fetchGoals()
    return { error }
  }

  return { goals, loading, addGoal, updateGoal, deleteGoal, refetch: fetchGoals }
}

// ── User Settings ────────────────────────────────────────────────────────────
export const useUserSettings = () => {
  const { user } = useAuth()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const fetchSettings = useCallback(async () => {
    if (!user) return
    setLoading(true)

    // Try to get existing settings
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.error('Error fetching settings:', error)
    }

    if (!data) {
      // Row not created yet by trigger — create it now
      const { data: created } = await supabase
        .from('user_settings')
        .insert({ user_id: user.id })
        .select()
        .single()
      setSettings(created as UserSettings | null)
    } else {
      setSettings(data as UserSettings)
    }

    setLoading(false)
  }, [user])

  useEffect(() => { fetchSettings() }, [fetchSettings])

  const updateSettings = async (updates: Partial<UserSettings>) => {
    if (!user || !settings) return { error: new Error('Not ready') }
    setSaving(true)
    const { data, error } = await supabase
      .from('user_settings')
      .update(updates)
      .eq('user_id', user.id)
      .select()
      .single()
    if (!error && data) setSettings(data as UserSettings)
    setSaving(false)
    return { error }
  }

  const triggerManualSync = async () => {
    if (!settings) return { error: new Error('No settings') }

    // Mark as running
    await updateSettings({ last_sync_status: 'running', last_sync_message: 'Sync started...' })

    try {
      // Call the Netlify function endpoint
      const response = await fetch('/.netlify/functions/sync-wealth-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          wealthUrl: settings.excel_wealth_url,
          etfUrl: settings.excel_etf_url,
          transactionsUrl: settings.excel_transactions_url,
        }),
      })
      const result = await response.json()

      if (response.ok) {
        await updateSettings({
          last_sync_status: 'success',
          last_sync_at: new Date().toISOString(),
          last_sync_message: result.message ?? 'Sync completed successfully',
        })
        return { error: null, result }
      } else {
        await updateSettings({
          last_sync_status: 'error',
          last_sync_at: new Date().toISOString(),
          last_sync_message: result.error ?? 'Sync failed',
        })
        return { error: new Error(result.error) }
      }
    } catch (e) {
      await updateSettings({
        last_sync_status: 'error',
        last_sync_at: new Date().toISOString(),
        last_sync_message: (e as Error).message,
      })
      return { error: e as Error }
    }
  }

  return { settings, loading, saving, updateSettings, triggerManualSync, refetch: fetchSettings }
}
