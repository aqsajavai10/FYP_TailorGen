"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"
import { FcGoogle } from "react-icons/fc"
import { AlertCircle, Loader2, CheckCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { supabase } from "@/lib/supabase"

// Import zod for validation
import * as z from "zod"

// Update the email schema to accept any valid email format
const emailSchema = z.string().email({ message: "Please enter a valid email address" })

// Replace the existing passwordSchema with this simpler version
const passwordSchema = z.string().min(6, { message: "Password must be at least 6 characters" })

// Add this new function to check password strength
function checkPasswordStrength(password: string): { strength: "weak" | "medium" | "strong"; color: string } {
  if (!password) return { strength: "weak", color: "text-red-500" }

  // Calculate password strength
  let score = 0

  // Length check
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1

  // Character variety checks
  if (/[A-Z]/.test(password)) score += 1
  if (/[a-z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  // Determine strength based on score
  if (score <= 2) return { strength: "weak", color: "text-red-500" }
  if (score <= 4) return { strength: "medium", color: "text-yellow-500" }
  return { strength: "strong", color: "text-green-500" }
}

export default function RegisterPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verificationSent, setVerificationSent] = useState(false)
  const { signInWithGoogle, user } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  // If user is already logged in, redirect to home
  useEffect(() => {
    if (user) {
      router.push("/")
    }
  }, [user, router])

  const handleGoogleSignUp = async () => {
    setIsLoading(true)
    setError(null)
    try {
      await signInWithGoogle()
      // The redirect will be handled by the useEffect above
    } catch (error: any) {
      console.error("Google sign up error:", error)
      setError(error.message || "Failed to sign up with Google")
    } finally {
      setIsLoading(false)
    }
  }

  // Update the handleEmailSignUp function to handle profile creation errors
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password || !name || !phone) {
      setError("Please fill in all fields")
      return
    }

    // Validate email format
    try {
      emailSchema.parse(email)
    } catch (validationError: any) {
      setError(validationError.errors?.[0]?.message || "Invalid email format")
      return
    }

    // Validate password - only check minimum length
    try {
      passwordSchema.parse(password)
    } catch (validationError: any) {
      setError(validationError.errors?.[0]?.message || "Password is too short")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // For demo purposes, simulate successful registration
        setVerificationSent(true)
        toast({
          title: "Account created",
          description: "Your account has been created successfully. Please check your email for verification.",
        })
        return
      }

      // Register with Supabase
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: name,
            phone_number: phone,
            role: "customer", // Set default role to customer
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (signUpError) throw signUpError

      // Wait a moment for the auth record to be created
      await new Promise((resolve) => setTimeout(resolve, 1000))

      try {
        // Create user profile in the profiles table
        if (data.user?.id) {
          const { error: profileError } = await supabase.from("profiles").insert({
            id: data.user.id,
            email: email,
            display_name: name,
            phone_number: phone,
            role: "customer",
          })

          if (profileError) {
            console.error("Error creating profile:", profileError)
            // Continue anyway - the auth hook will create the profile if needed
          }
        }
      } catch (profileError) {
        console.error("Error in profile creation:", profileError)
        // Continue anyway - the auth hook will create the profile if needed
      }

      // Show verification message instead of redirecting
      setVerificationSent(true)
      toast({
        title: "Account created",
        description: "Your account has been created successfully. Please check your email for verification.",
      })
    } catch (error: any) {
      console.error("Email registration error:", error)
      setError(error.message || "Failed to create account")
    } finally {
      setIsLoading(false)
    }
  }

  const passwordStrength = checkPasswordStrength(password)

  // If verification was sent, show a different UI
  if (verificationSent) {
    return (
      <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-8rem)] py-8">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">Verify your email</CardTitle>
            <CardDescription>We've sent a verification link to your email address</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
              <h3 className="text-xl font-medium mb-2">Check your inbox</h3>
              <p className="text-muted-foreground mb-4">
                We've sent a verification link to <span className="font-medium">{email}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Please click the link in the email to verify your account. If you don't see the email, check your spam
                folder.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <div className="w-full space-y-2">
              <Button variant="outline" className="w-full" onClick={() => router.push("/login")}>
                Go to login
              </Button>
              <div className="text-sm text-center text-muted-foreground">
                Didn't receive the email?{" "}
                <Button variant="link" className="p-0 h-auto" onClick={handleEmailSignUp}>
                  Resend verification
                </Button>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-8rem)] py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>Enter your information to create an account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Registration Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleEmailSignUp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {password && (
                <div className="text-xs mt-2">
                  <div className="flex items-center gap-2">
                    <span>Password strength:</span>
                    <span className={checkPasswordStrength(password).color}>
                      {checkPasswordStrength(password).strength}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full mt-1">
                    <div
                      className={`h-full rounded-full ${
                        checkPasswordStrength(password).strength === "weak"
                          ? "w-1/3 bg-red-500"
                          : checkPasswordStrength(password).strength === "medium"
                            ? "w-2/3 bg-yellow-500"
                            : "w-full bg-green-500"
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    {checkPasswordStrength(password).strength === "weak"
                      ? "Consider using a longer password with different character types"
                      : checkPasswordStrength(password).strength === "medium"
                        ? "Good password, but could be stronger with more variety"
                        : "Excellent password strength!"}
                  </p>
                </div>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>

          <Button
            variant="outline"
            type="button"
            onClick={handleGoogleSignUp}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 h-12 w-full"
          >
            <FcGoogle className="h-5 w-5" />
            <span>{isLoading ? "Signing up..." : "Sign up with Google"}</span>
          </Button>
        </CardContent>
        <CardFooter>
          <div className="text-sm text-center w-full text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
