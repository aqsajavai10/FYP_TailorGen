"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import AdminSidebar from "@/components/admin/admin-sidebar"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/components/ui/use-toast"
import MobileAdminHeader from "@/components/admin/mobile-admin-header"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth()
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [hasChecked, setHasChecked] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Only proceed after auth has loaded
    if (!loading && !hasChecked) {
      setHasChecked(true)

      if (!user || !isAdmin) {
        // Show toast notification for unauthorized access
        toast({
          title: "Access Denied",
          description: "Admin access not allowed for your account.",
          variant: "destructive",
          duration: 3000,
        })

        // Redirect to home page after a short delay to allow toast to be seen
        setTimeout(() => {
          router.push("/")
        }, 1000)
      } else {
        setIsAuthorized(true)
      }
    }
  }, [user, isAdmin, loading, router, toast, hasChecked])

  // Show loading while checking admin status
  if (loading || (!isAuthorized && hasChecked)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4">Checking admin access...</p>
          <Toaster />
        </div>
      </div>
    )
  }

  // If we get here, the user is an admin - show the admin layout with sidebar
  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className="hidden md:block md:w-64">
        <AdminSidebar />
      </div>
      <div className="block md:hidden">
        <MobileAdminHeader />
      </div>
      <div className="flex-1 overflow-auto">
        <main className="p-4 md:p-6">{children}</main>
      </div>
      <Toaster />
    </div>
  )
}
