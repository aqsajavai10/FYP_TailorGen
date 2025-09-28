"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { ShoppingCart, Menu, LogIn, Heart, Home, Search, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"
import { useWishlist } from "@/contexts/wishlist-context"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ThemeSwitcher } from "@/components/theme-switcher"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/ui/use-toast"

export default function Header() {
  const { user, userData, signOut, isAdmin } = useAuth()
  const { totalItems } = useCart()
  const { items: wishlistItems } = useWishlist()
  const pathname = usePathname()
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Handle scroll effect for header
  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Handle clicks outside the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isDropdownOpen])

const routes = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Products", icon: Package },
  { href: "/categories", label: "Categories", icon: Package },
  { href: "/customize", label: "Customized", icon: Package },
  { href: "/customizer", label: "3D Customizer", icon: Package }, // integrated internal route
  { href: "/about", label: "About", icon: Package },
]


  const handleSignIn = () => {
    router.push("/login")
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`)
      setShowSearch(false)
    }
  }

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen)
  }

  const handleNavigation = (href: string) => {
    router.push(href)
    setIsMenuOpen(false) // Close the menu when navigating
  }

  // Don't render anything on the server to prevent hydration errors
  if (!mounted) {
    return null
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full backdrop-blur transition-all duration-300 ${
          scrolled
            ? "border-b bg-background/95 supports-[backdrop-filter]:bg-background/60 shadow-sm"
            : "bg-background/0"
        }`}
      >
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4 md:gap-8">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex items-center">
                <Image src="/tailorgen-logo.png" alt="TailorGen Logo" width={40} height={40} className="dark:invert" />
                <span className="ml-2 text-xl font-bold hidden lg:inline">TailorGen</span>
              </div>
            </Link>

            <nav className="hidden md:flex gap-6">
  {routes.map((route) => {
    const isExternal = route.href.startsWith("http")
    if (isExternal) {
      return (
        <a
          key={route.href}
          href={route.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium transition-all duration-200 hover:text-primary relative text-muted-foreground"
        >
          {route.label}
        </a>
      )
    }
    return (
      <Link
        key={route.href}
        href={route.href}
        className={`text-sm font-medium transition-all duration-200 hover:text-primary relative ${
          pathname === route.href ? "text-foreground" : "text-muted-foreground"
        } after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full`}
      >
        {route.label}
      </Link>
    )
  })}
</nav>

          </div>

          <div className="flex items-center gap-3">
            <AnimatePresence>
              {showSearch ? (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="relative hidden md:block"
                  onSubmit={handleSearch}
                >
                  <Input
                    type="search"
                    placeholder="Search products..."
                    className="w-[200px] lg:w-[300px]"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full"
                    onClick={() => setShowSearch(false)}
                  >
                    <span className="sr-only">Close</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </Button>
                </motion.form>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="hidden md:block"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowSearch(true)}
                    className="rounded-full transition-all duration-200 hover:bg-primary/10"
                  >
                    <Search className="h-5 w-5" />
                    <span className="sr-only">Search</span>
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            <ThemeSwitcher />

            {user && (
              <Link href="/wishlist">
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative transition-all duration-200 hover:bg-primary/10"
                >
                  <Heart className="h-5 w-5 transition-transform duration-200 hover:scale-110 text-red-500" />
                  {wishlistItems.length > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -right-2 -top-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs animate-in fade-in-50 duration-300"
                    >
                      {wishlistItems.length}
                    </Badge>
                  )}
                </Button>
              </Link>
            )}

            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative transition-all duration-200 hover:bg-primary/10">
                <ShoppingCart className="h-5 w-5 transition-transform duration-200 hover:scale-110 cart-icon" />
                {totalItems > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -right-2 -top-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs animate-in fade-in-50 duration-300"
                  >
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>

            {user ? (
              <div className="relative" ref={dropdownRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  onClick={toggleDropdown}
                  aria-expanded={isDropdownOpen}
                  aria-haspopup="true"
                >
                  <Avatar className="h-8 w-8 ring-2 ring-offset-2 ring-offset-background ring-primary/50">
                    <AvatarImage src={userData?.photo_url || undefined} alt={userData?.display_name || "User"} />
                    <AvatarFallback>{userData?.display_name?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                </Button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-black text-white border border-border z-50">
                    <div className="flex flex-col space-y-1 p-2">
                      <p className="text-sm font-medium">{userData?.display_name || user.email}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="border-t border-border">
                      <Link
                        href="/orders"
                        className="block px-4 py-2 text-sm hover:bg-muted transition-colors"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        Orders
                      </Link>
                      <Link
                        href="/wishlist"
                        className="block px-4 py-2 text-sm hover:bg-muted transition-colors"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        Wishlist
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="block px-4 py-2 text-sm hover:bg-muted transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false)
                          signOut()
                        }}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors border-t border-border"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Button variant="default" size="sm" onClick={handleSignIn} className="hidden md:flex btn-hover">
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </Button>
            )}

            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[80vw] sm:w-[350px] p-0">
                <SheetHeader className="border-b p-4">
                  <SheetTitle>Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col h-full">
                  <div className="p-4 border-b">
                    <form onSubmit={handleSearch} className="flex gap-2">
                      <Input
                        type="search"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        onClick={() => {
                          if (searchQuery.trim()) {
                            setIsMenuOpen(false)
                          }
                        }}
                      >
                        Search
                      </Button>
                    </form>
                  </div>
                  <div className="flex-1 overflow-auto py-4">
                    <nav className="flex flex-col gap-1 px-2">
                      {routes.map((route) => (
                        <button
                          key={route.href}
                          onClick={() => handleNavigation(route.href)}
                          className={`flex items-center rounded-md px-4 py-3 text-sm font-medium transition-colors hover:bg-muted mobile-touch-target text-left ${
                            pathname === route.href ? "bg-muted" : ""
                          }`}
                        >
                          <route.icon className="mr-3 h-5 w-5" />
                          {route.label}
                        </button>
                      ))}

                      {user && (
                        <button
                          onClick={() => handleNavigation("/wishlist")}
                          className={`flex items-center rounded-md px-4 py-3 text-sm font-medium transition-colors hover:bg-muted mobile-touch-target text-left ${
                            pathname === "/wishlist" ? "bg-muted" : ""
                          }`}
                        >
                          <Heart className="mr-3 h-5 w-5 text-red-500" />
                          Wishlist
                          {wishlistItems.length > 0 && <Badge className="ml-auto">{wishlistItems.length}</Badge>}
                        </button>
                      )}
                    </nav>

                    {!user && (
                      <div className="mt-6 px-6">
                        <Button
                          onClick={() => {
                            handleSignIn()
                            setIsMenuOpen(false)
                          }}
                          className="w-full btn-hover"
                        >
                          <LogIn className="mr-2 h-4 w-4" />
                          Sign In
                        </Button>
                      </div>
                    )}
                  </div>

                  {user && (
                    <div className="border-t p-4">
                      <div className="flex items-center gap-4 mb-4">
                        <Avatar className="h-10 w-10 ring-2 ring-offset-2 ring-offset-background ring-primary/50">
                          <AvatarImage src={userData?.photo_url || undefined} alt={userData?.display_name || "User"} />
                          <AvatarFallback>{userData?.display_name?.charAt(0) || "U"}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{userData?.display_name || "User"}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      {isAdmin && (
                        <Button variant="outline" onClick={() => handleNavigation("/admin")} className="w-full mb-2">
                          Admin Dashboard
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => {
                          signOut()
                          setIsMenuOpen(false)
                        }}
                        className="w-full"
                      >
                        Logout
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  )
}
