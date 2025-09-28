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

// Create a client with the anon key for regular user operations
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// Create a client with the service role key for admin operations
export const adminSupabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
  },
})

// Create a helper for server-side operations
export const createServerSupabaseClient = () => {
  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
    },
  })
}

// Re-export the Supabase clients

// Add any additional service functions related to Supabase here
export async function fetchUserProfile(userId: string) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single()

  if (error) {
    throw new Error(`Error fetching user profile: ${error.message}`)
  }

  return data
}

// Export any Supabase-specific service functions here
export const getSupabaseStatus = async () => {
  try {
    const { data, error } = await supabase.from("products").select("id").limit(1)
    if (error) {
      return { status: "error", message: error.message }
    }
    return { status: "online", message: "Supabase is connected" }
  } catch (error) {
    return { status: "error", message: "Failed to connect to Supabase" }
  }
}

// Add other Supabase-specific service functions as needed
// Add more Supabase-related service functions as needed
