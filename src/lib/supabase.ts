import type { SupabaseClient } from '@supabase/supabase-js'

// Interactive Demo Branch: Runs 100% isolated in browser local storage so visitors
// can freely test booking, serial tracking, ERP income/expenses, staff payroll,
// photo uploads, and settings without touching any live production database.
export const isSupabaseConfigured = false
export const supabase: SupabaseClient | null = null
export const IS_DEMO_BUILD = true
