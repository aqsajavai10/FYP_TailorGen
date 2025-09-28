"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { getUser, createUser } from "@/lib/services/db"
import { useToast } from "@/components/ui/use-toast"
import type { User } from "@supabase/supabase-js"

const AuthContext = createContext<{
  user: User | null
  userData: any | null
  loading: boolean
  isAdmin: boolean
  signInWithGoogle: () => Promise<void>
  signInWithCredentials: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}>({
  user: null,
  userData: null,
  loading: true,
  isAdmin: false,
  signInWithGoogle: async () => {},
  signInWithCredentials: async () => {},
  signOut: async () => {},
})

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const { toast } = useToast()
  const [previousAuthState, setPreviousAuthState] = useState<string | null>(null)

  // Check localStorage for admin status on initial load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedAdminStatus = localStorage.getItem("isAdmin") === "true"
      setIsAdmin(storedAdminStatus)
    }
  }, [])

  useEffect(() => {
    // Set up auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session?.user?.id)

      // Store previous auth state to detect sign-in events
      const wasSignedIn = previousAuthState === "SIGNED_IN"
      const isSignedIn = event === "SIGNED_IN"
      setPreviousAuthState(event)

      setUser(session?.user || null)

      if (session?.user) {
        try {
          // Check if user exists in our database using adminSupabase
          let userData = await getUser(session.user.id)
          console.log("User data from getUser:", userData)

          // If user doesn't exist in our database, create them
          if (!userData) {
            console.log("Creating new user record for:", session.user.id)

            // Get user metadata from the session
            const displayName = session.user.user_metadata?.name || session.user.email?.split("@")[0] || "User"
            const photoURL = session.user.user_metadata?.avatar_url
            const phone = session.user.user_metadata?.phone_number || ""

            try {
              // Create user in our database
              userData = await createUser(session.user.id, {
                email: session.user.email,
                displayName: displayName,
                photoURL: photoURL,
                phone: phone,
                role: userData?.role || "customer", // Use existing role if available
              })
              console.log("User created successfully:", userData)
            } catch (createError) {
              console.error("Error creating user:", createError)
            }

            // IMPORTANT: Ensure we have a record in the Supabase profiles table
            try {
              const { error: profileError } = await supabase.from("profiles").upsert(
                [
                  {
                    id: session.user.id,
                    email: session.user.email,
                    display_name: displayName,
                    phone_number: phone,
                    photo_url: photoURL,
                    role: "customer", // Default role
                  },
                ],
                { onConflict: "id" },
              )

              if (profileError) {
                console.error("Error creating/updating profile in Supabase:", profileError)
              } else {
                console.log("Profile created/updated successfully in Supabase")
              }
            } catch (profileError) {
              console.error("Exception creating/updating profile:", profileError)
            }
          }

          if (userData) {
            // Ensure we have the correct role from the profiles table
            try {
              const { data: profileData, error: profileError } = await supabase
                .from("profiles")
                .select("role")
                .eq("id", session.user.id)
                .single()

              if (!profileError && profileData) {
                // Update userData with the role from profiles
                userData.role = profileData.role

                // Set admin status based on role
                const isUserAdmin = profileData.role === "admin"
                setIsAdmin(isUserAdmin)

                // Store admin status in localStorage
                if (typeof window !== "undefined") {
                  localStorage.setItem("isAdmin", isUserAdmin ? "true" : "false")
                }

                console.log("User admin status:", isUserAdmin)
              }
            } catch (roleError) {
              console.error("Error fetching user role:", roleError)
            }

            setUserData(userData)

            // If this is a new sign-in (not just a refresh), sync cart and wishlist
            if (isSignedIn && !wasSignedIn) {
              // We'll dispatch custom events that the cart and wishlist providers will listen for
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("user-signed-in", { detail: { userId: session.user.id } }))
              }
            }
          }
        } catch (error) {
          console.error("Error handling user data:", error)
        }
      } else {
        setUserData(null)
        setIsAdmin(false)
        // Clear admin status from localStorage
        if (typeof window !== "undefined") {
          localStorage.removeItem("isAdmin")
        }
      }

      setLoading(false)
    })

    // Get initial session
    const initializeAuth = async () => {
      try {
        // Check if user just logged out
        if (typeof window !== "undefined" && localStorage.getItem("just_logged_out") === "true") {
          localStorage.removeItem("just_logged_out") // Clear the flag
          setUser(null)
          setUserData(null)
          setIsAdmin(false)
          setLoading(false)
          return // Do not proceed with getting session
        }

        const {
          data: { session },
        } = await supabase.auth.getSession()

        setUser(session?.user || null)

        if (session?.user) {
          try {
            // Check if user exists in our database using adminSupabase
            let userData = await getUser(session.user.id)

            // If user doesn't exist in our database, create them
            if (!userData) {
              console.log("Creating new user record for:", session.user.id)

              // Get user metadata from the session
              const displayName = session.user.user_metadata?.name || session.user.email?.split("@")[0] || "User"
              const photoURL = session.user.user_metadata?.avatar_url
              const phone = session.user.user_metadata?.phone_number || ""

              try {
                // Create user in our database
                userData = await createUser(session.user.id, {
                  email: session.user.email,
                  displayName: displayName,
                  photoURL: photoURL,
                  phone: phone,
                  role: userData?.role || "customer", // Use existing role if available
                })
              } catch (createError) {
                console.error("Error creating user during initialization:", createError)
              }

              // Also ensure we have a record in the Supabase profiles table
              try {
                const { error: profileError } = await supabase.from("profiles").upsert(
                  [
                    {
                      id: session.user.id,
                      email: session.user.email,
                      display_name: displayName,
                      phone_number: phone,
                      photo_url: photoURL,
                      role: "customer", // Default role
                    },
                  ],
                  { onConflict: "id" },
                )

                if (profileError) {
                  console.error("Error creating/updating profile in Supabase during initialization:", profileError)
                }
              } catch (profileError) {
                console.error("Exception creating/updating profile during initialization:", profileError)
              }
            }

            if (userData) {
              // Ensure we have the correct role from the profiles table
              try {
                const { data: profileData, error: profileError } = await supabase
                  .from("profiles")
                  .select("role")
                  .eq("id", session.user.id)
                  .single()

                if (!profileError && profileData) {
                  // Update userData with the role from profiles
                  userData.role = profileData.role

                  // Set admin status based on role
                  const isUserAdmin = profileData.role === "admin"
                  setIsAdmin(isUserAdmin)

                  // Store admin status in localStorage
                  if (typeof window !== "undefined") {
                    localStorage.setItem("isAdmin", isUserAdmin ? "true" : "false")
                  }

                  console.log("User admin status (init):", isUserAdmin)
                }
              } catch (roleError) {
                console.error("Error fetching user role during initialization:", roleError)
              }

              setUserData(userData)
            }
          } catch (error) {
            console.error("Error handling user data during initialization:", error)
          }
        }
      } catch (error) {
        console.error("Error initializing auth:", error)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()

    return () => {
      subscription?.unsubscribe()
    }
  }, [toast, previousAuthState])

  // Update the signInWithGoogle function to store user data in Supabase profiles table
  const signInWithGoogle = async () => {
    try {
      // Get the current URL for proper redirection
      const origin = typeof window !== "undefined" ? window.location.origin : ""

      // Determine if we're in development or production
      const isDevelopment =
        process.env.NODE_ENV === "development" ||
        (typeof window !== "undefined" && window.location.hostname === "localhost")

      // Set the redirect URL based on environment
      const redirectUrl = isDevelopment ? `${origin}/auth/callback?popup=true` : `${origin}/auth/callback`

      console.log("Redirecting to:", redirectUrl)

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
          queryParams: {
            // Force a refresh of the token to ensure proper redirection
            prompt: "select_account",
          },
        },
      })

      if (error) {
        throw error
      }
    } catch (error: any) {
      console.error("Error signing in with Google:", error)
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: error.message || "Failed to sign in with Google",
      })
      throw error
    }
  }

  const signInWithCredentials = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error("Error signing in with credentials:", error)
        throw error
      }

      // Dispatch sign-in event for cart syncing
      if (data?.user?.id && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("user-signed-in", { detail: { userId: data.user.id } }))
      }
    } catch (error: any) {
      console.error("Error signing in with credentials:", error)
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: error.message || "Failed to sign in with credentials",
      })
      throw error
    }
  }

  const signOut = async () => {
    try {
      // First clear local state
      setUser(null)
      setUserData(null)
      setIsAdmin(false)

      // Clear admin status from localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("isAdmin")
        // Clear cart from localStorage
        localStorage.removeItem("cart")
        // Set a flag to indicate a recent logout
        localStorage.setItem("just_logged_out", "true")
      }

      // Then sign out from Supabase
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error("Error signing out:", error)
        throw error
      }

      // Force page reload to clear any cached state
      if (typeof window !== "undefined") {
        window.location.reload()
      }

      toast({
        title: "Signed out",
        description: "You have been successfully signed out",
      })
    } catch (error) {
      console.error("Error signing out:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to sign out. Please try again.",
      })
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        loading,
        isAdmin,
        signInWithGoogle,
        signInWithCredentials,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
