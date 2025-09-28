"use client"

import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"

export function NavigationControls() {
  const router = useRouter()
  const pathname = usePathname()
  const { signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    router.push("/")
  }

  const handleExit = () => {
    router.push("/")
  }

  const handleBack = () => {
    router.back()
  }

  // Don't show navigation controls on the login page
  if (pathname === "/") return null

  return (
    <div className="fixed top-4 right-4 flex space-x-2">
      {pathname !== "/dashboard" && (
        <Button variant="outline" onClick={handleBack}>
          Back
        </Button>
      )}
      <Button variant="outline" onClick={handleLogout}>
        Logout
      </Button>
      <Button variant="outline" onClick={handleExit}>
        Exit
      </Button>
    </div>
  )
}
