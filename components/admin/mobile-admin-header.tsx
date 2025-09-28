"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu, X, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useToast } from "@/components/ui/use-toast"

export default function MobileAdminHeader() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSignOut = () => {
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
    },
    {
      href: "/admin/products",
      label: "Products",
    },
    {
      href: "/admin/categories",
      label: "Categories",
    },
    {
      href: "/admin/orders",
      label: "Orders",
    },
    {
      href: "/admin/discounts",
      label: "Discounts",
    },
    {
      href: "/admin/users",
      label: "Users",
    },
  ]

  return (
    <div className="flex h-14 items-center justify-between border-b px-4">
      <div className="font-semibold">Admin Dashboard</div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[250px] sm:w-[300px]">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between py-2 border-b">
              <h2 className="font-semibold text-lg">Admin Menu</h2>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <nav className="flex-1 py-4">
              <ul className="space-y-2">
                {routes.map((route) => (
                  <li key={route.href}>
                    <Link
                      href={route.href}
                      className="flex items-center px-3 py-2 text-sm rounded-md hover:bg-muted"
                      onClick={() => setOpen(false)}
                    >
                      {route.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="py-4 border-t">
              <Button variant="destructive" className="w-full flex items-center gap-2" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
