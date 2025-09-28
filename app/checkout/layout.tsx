"use client"

import type React from "react"

import { useEffect, useState } from "react"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Don't render anything on the server to prevent hydration errors
  if (!mounted) {
    return null
  }

  return <div className="min-h-screen">{children}</div>
}
