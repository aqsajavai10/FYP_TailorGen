// Update the admin access functions to use Google RBAC

// Hard-coded admin credentials for initial access
const ADMIN_USERNAME = "admin"
const ADMIN_PASSWORD = "admin123"

// Simple function to set admin access
export function setAdminAccess(username: string, password: string) {
  if (typeof window !== "undefined") {
    // Check if credentials match
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      // Store admin access in session storage (cleared when browser closes)
      sessionStorage.setItem("isAdmin", "true")
      // Set isAdmin cookie for middleware (expires in 1 day)
      document.cookie = "isAdmin=true; path=/; max-age=86400"
      return true
    }
    return false
  }
  return false
}

// Check if admin access is granted (client-side)
export function hasAdminAccess() {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem("isAdmin") === "true"
  }
  return false
}

// Check if admin access is granted (server-side)
export function hasAdminAccessServer() {
  if (typeof window === "undefined") {
    try {
      const { cookies } = require("next/headers")
      const adminCookie = cookies().get("isAdmin")
      return adminCookie?.value === "true"
    } catch (e) {
      console.error("Error checking admin access:", e)
      return false
    }
  }
  return false
}

// Unified check for admin access
export async function checkAdminAccess() {
  try {
    if (typeof window !== "undefined") {
      return hasAdminAccess()
    } else {
      return hasAdminAccessServer()
    }
  } catch (error) {
    console.error("Error checking admin access:", error)
    return false
  }
}

// Clear admin access
export function clearAdminAccess() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("isAdmin")
    // Remove isAdmin cookie
    document.cookie = "isAdmin=; path=/; max-age=0"
    return true
  }
  return false
}
