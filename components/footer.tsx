"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, ArrowUp } from "lucide-react"

export default function Footer() {
  const router = useRouter()
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Set mounted to true after component mounts
  useEffect(() => {
    setMounted(true)
  }, [])

  const currentYear = new Date().getFullYear()

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // If not mounted yet, return a placeholder with the same structure
  if (!mounted) {
    return (
      <footer className="border-t bg-background relative">
        <div className="container py-12 px-4 mx-auto">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
            {/* Placeholder content */}
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="border-t bg-background relative">
      {/* Scroll to top button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-20 right-4 z-50 p-2 rounded-full bg-primary text-white shadow-lg transition-all duration-300 sm:bottom-4 ${
          showScrollTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
        }`}
        aria-label="Scroll to top"
        suppressHydrationWarning
      >
        <ArrowUp className="h-5 w-5" />
      </button>

      <div className="container py-12 px-4 mx-auto">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center space-x-2">
              <Image src="/tailorgen-logo.png" alt="TailorGen Logo" width={40} height={40} className="dark:invert" />
              <h3 className="text-xl font-bold">TailorGen</h3>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Your one-stop shop for all your needs. We offer a wide range of products at competitive prices.
            </p>
            <div className="flex space-x-4">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 transition-all duration-200 hover:scale-110 hover:bg-primary/10 dark:accent-bg-purple"
                suppressHydrationWarning
              >
                <Facebook className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 transition-all duration-200 hover:scale-110 hover:bg-primary/10 dark:accent-bg-blue"
                suppressHydrationWarning
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 transition-all duration-200 hover:scale-110 hover:bg-primary/10 dark:accent-bg-teal"
                suppressHydrationWarning
              >
                <Instagram className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 transition-all duration-200 hover:scale-110 hover:bg-primary/10"
                suppressHydrationWarning
              >
                <Youtube className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-medium">Shop</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/products"
                  className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block dark:hover:accent-text-blue"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block dark:hover:accent-text-purple"
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/discounts"
                  className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block dark:hover:accent-text-teal"
                >
                  Discounts
                </Link>
              </li>
              <li>
                <Link
                  href="/new-arrivals"
                  className="text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 inline-block dark:hover:accent-text-blue"
                >
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-medium">Account</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/profile"
                  className="text-muted-foreground hover:text-foreground transition-colors dark:hover:accent-text-purple"
                >
                  Profile
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="text-muted-foreground hover:text-foreground transition-colors dark:hover:accent-text-blue"
                >
                  Orders
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="text-muted-foreground hover:text-foreground transition-colors dark:hover:accent-text-teal"
                >
                  Cart
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-medium">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground group hover:text-foreground transition-all duration-200">
                <Mail className="h-4 w-4 group-hover:text-primary transition-all duration-200 dark:group-hover:accent-text-blue" />
                <span>support@tailorgen.com</span>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground group hover:text-foreground transition-all duration-200">
                <Phone className="h-4 w-4 group-hover:text-primary transition-all duration-200 dark:group-hover:accent-text-purple" />
                <span>+1 (123) 456-7890</span>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground group hover:text-foreground transition-all duration-200">
                <MapPin className="h-4 w-4 group-hover:text-primary transition-all duration-200 dark:group-hover:accent-text-teal" />
                <span>123 Main St, New York, NY 10001</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} TailorGen. All rights reserved.</p>
          <div className="mt-2 flex justify-center space-x-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors dark:hover:accent-text-blue">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors dark:hover:accent-text-purple">
              Terms of Service
            </Link>
            <Link href="/shipping" className="hover:text-foreground transition-colors dark:hover:accent-text-teal">
              Shipping Info
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
