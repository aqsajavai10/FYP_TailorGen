import { createClient } from "@supabase/supabase-js"
import type { Database } from "@/types/supabase"

// Fallback values for development - replace these with your actual Supabase project values
const FALLBACK_SUPABASE_URL = "https://ljphsdqjfnqermnaosza.supabase.co"
const FALLBACK_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqcGhzZHFqZm5xZXJtbmFvc3phIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDMyNzcyNTQsImV4cCI6MjA1ODg1MzI1NH0.ADib_DK8ZWq_exKiCNA-G89h3JdiE5SiJVz7YykPmDE"
const FALLBACK_SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqcGhzZHFqZm5xZXJtbmFvc3phIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0MzI3NzI1NCwiZXhwIjoyMDU4ODUzMjU0fQ.8XIw34a49rfb832lxFDa61YQWRZtz7aVCwfPGPkKJO0"

// Try to use environment variables, fall back to hardcoded values if not available
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || FALLBACK_SERVICE_ROLE_KEY

// Create a singleton pattern for Supabase clients
let supabaseInstance: ReturnType<typeof createClient<Database>> | null = null
let adminSupabaseInstance: ReturnType<typeof createClient<Database>> | null = null

// Create a client with the anon key for regular user operations
export const supabase = (() => {
  if (supabaseInstance) return supabaseInstance

  supabaseInstance = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      storageKey: "supabase-auth",
    },
  })

  return supabaseInstance
})()

// Create a client with the service role key for admin operations
export const adminSupabase = (() => {
  if (adminSupabaseInstance) return adminSupabaseInstance

  adminSupabaseInstance = createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      storageKey: "supabase-admin-auth",
    },
  })

  return adminSupabaseInstance
})()

// Create a helper for server-side operations
export const createServerSupabaseClient = () => {
  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
    },
  })
}
