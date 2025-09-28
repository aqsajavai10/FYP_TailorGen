"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Package, Tag, ShoppingCart, Percent, Users, LogOut } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"

export default function AdminSidebar() {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  // Prevent hydration errors
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    toast({
      title: "Signed out successfully",
      description: "You have been signed out of the admin panel",
    })
    router.push("/")
  }

  const routes = [
    {
      href: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      href: "/admin/products",
      label: "Products",
      icon: Package,
    },
    {
      href: "/admin/categories",
      label: "Categories",
      icon: Tag,
    },
    {
      href: "/admin/orders",
      label: "Orders",
      icon: ShoppingCart,
    },
    {
      href: "/admin/discounts",
      label: "Discounts",
      icon: Percent,
    },
    {
      href: "/admin/users",
      label: "Users",
      icon: Users,
    },
  ]

  if (!mounted) {
    return <div className="border-r bg-muted/40 h-screen"></div>
  }

  return (
    <div className="border-r bg-muted/40 flex flex-col h-screen">
      <div className="flex h-14 items-center border-b px-4 font-semibold">Admin Dashboard</div>
      <div className="flex-1 overflow-auto py-2 flex flex-col">
        <nav className="grid items-start px-2 text-sm font-medium">
          {routes.map((route) => {
            const Icon = route.icon
            return (
              <Link
                key={route.href}
                href={route.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${
                  pathname === route.href ? "bg-muted text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {route.label}
              </Link>
            )
          })}
        </nav>
        <div className="mt-4 px-2">
          <Button variant="destructive" className="w-full flex items-center gap-2" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
