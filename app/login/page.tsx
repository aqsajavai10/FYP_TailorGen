"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"
import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"
import { useWishlist } from "@/contexts/wishlist-context"
import Link from "next/link"
import { FcGoogle } from "react-icons/fc"
import { AlertCircle, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Import zod for validation
import * as z from "zod"

// Update the email schema to accept any valid email format
const emailSchema = z.string().email({ message: "Please enter a valid email address" })

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { signInWithGoogle, signInWithCredentials, user, userData } = useAuth()
  const { syncCart } = useCart()
  const { syncWishlist } = useWishlist()
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect") || "/"

  // Add a state for popup error
  const [popupError, setPopupError] = useState(false)
  const [popupBlocked, setPopupBlocked] = useState(false)

  // If user is already logged in, redirect to the redirect URL or /admin if admin
  useEffect(() => {
    if (user && userData) {
      const syncUserData = async () => {
        try {
          // Sync cart first
          await syncCart()
          await syncWishlist()

          // Then redirect
          if (redirectUrl.startsWith("/admin") && userData.role === "admin") {
            console.log("Admin user redirecting to admin area:", redirectUrl)
            router.push(redirectUrl)
          } else if (userData.role === "admin" && !redirectUrl.startsWith("/admin") && redirectUrl === "/") {
            router.push("/admin")
          } else {
            router.push(redirectUrl)
          }
        } catch (error) {
          console.error("Error syncing user data:", error)
          router.push(redirectUrl)
        }
      }
      syncUserData()
    }
  }, [user, userData, router, redirectUrl, syncCart, syncWishlist])

  // Update the handleEmailLogin function to use the simpler email validation
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!email || !password) {
      setError("Please enter both email and password")
      return
    }

    // For regular users, validate email format
    try {
      emailSchema.parse(email)
    } catch (validationError: any) {
      setError(validationError.errors?.[0]?.message || "Invalid email format")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await signInWithCredentials(email, password)
      // The redirect will be handled by the useEffect above
    } catch (error: any) {
      console.error("Email login error:", error)
      setError(error.message || "Failed to sign in with email and password")
    } finally {
      setIsLoading(false)
    }
  }

  // Update the handleGoogleLogin function
  const handleGoogleLogin = async () => {
    setIsLoading(true)
    setError(null)
    setPopupError(false)
    setPopupBlocked(false)

    try {
      await signInWithGoogle()
      // The redirect will be handled by the useEffect above
    } catch (error: any) {
      console.error("Google login error:", error)
      if (error.message?.includes("Popup blocked")) {
        setPopupBlocked(true)
      } else {
        setError(error.message || "Failed to sign in with Google")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-8rem)] py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Sign in</CardTitle>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {popupError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Popup Blocked</AlertTitle>
              <AlertDescription>
                Your browser blocked the authentication popup. Please allow popups for this site and try again.
              </AlertDescription>
            </Alert>
          )}
          {popupBlocked && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Popup Blocked</AlertTitle>
              <AlertDescription>
                Your browser blocked the authentication popup. Please allow popups for this site and try again.
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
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
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in with Email"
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
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 h-12 w-full"
          >
            <FcGoogle className="h-5 w-5" />
            <span>{isLoading ? "Signing in..." : "Sign in with Google"}</span>
          </Button>

          <div className="text-sm text-center text-muted-foreground">
            <p>If you see a "Content is blocked" message, please:</p>
            <ul className="list-disc list-inside mt-2 text-left">
              <li>Check if pop-ups are blocked in your browser</li>
              <li>Try disabling any ad blockers</li>
              <li>Try using a different browser</li>
            </ul>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="text-sm text-center text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary hover:underline">
              Sign up
            </Link>
          </div>
          <div className="text-sm text-center text-muted-foreground">
            <Link href="/forgot-password" className="text-primary hover:underline">
              Forgot your password?
            </Link>
          </div>
          {redirectUrl && redirectUrl !== "/" && (
            <div className="text-sm text-center text-muted-foreground">
              You'll be redirected to {redirectUrl.replace(/^\//g, "")} after login
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
