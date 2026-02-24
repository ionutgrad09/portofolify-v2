export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      wealth_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          total_wealth: number
          investments: number
          cash: number
          real_estate: number
          other_assets: number
          liabilities: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['wealth_entries']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['wealth_entries']['Insert']>
      }
      etf_holdings: {
        Row: {
          id: string
          user_id: string
          ticker: string
          name: string
          shares: number
          avg_buy_price: number
          current_price: number | null
          currency: string
          last_updated: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['etf_holdings']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['etf_holdings']['Insert']>
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          date: string
          type: 'income' | 'expense' | 'investment' | 'transfer'
          category: string
          amount: number
          currency: string
          description: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['transactions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['transactions']['Insert']>
      }
      goals: {
        Row: {
          id: string
          user_id: string
          title: string
          target_amount: number
          current_amount: number
          target_date: string | null
          category: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['goals']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['goals']['Insert']>
      }
      user_settings: {
        Row: {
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
        Insert: Omit<Database['public']['Tables']['user_settings']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['user_settings']['Insert']>
      }
    }
  }
}
