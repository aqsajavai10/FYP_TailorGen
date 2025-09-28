"use client"

import { useState, useEffect } from "react"
import type { Product } from "@/types"
import ProductCard from "./product-card"
import { fetchFeaturedProducts } from "@/lib/services/db"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [scrollPosition, setScrollPosition] = useState(0)
  const scrollAmount = 300

  useEffect(() => {
    const getProducts = async () => {
      try {
        setLoading(true)
        const featuredProducts = await fetchFeaturedProducts()
        setProducts(featuredProducts)
      } catch (err) {
        console.error("Error fetching featured products:", err)
        setError("Failed to load featured products. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    getProducts()
  }, [])

  const handleScroll = (direction: "left" | "right") => {
    const scrollContainer = document.getElementById("featured-products-container")
    if (scrollContainer) {
      const newPosition =
        direction === "left" ? Math.max(0, scrollPosition - scrollAmount) : scrollPosition + scrollAmount

      scrollContainer.scrollTo({
        left: newPosition,
        behavior: "smooth",
      })
      setScrollPosition(newPosition)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Featured Products</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-lg bg-gray-200 animate-pulse h-[300px]"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="relative">
          <h2 className="text-2xl font-bold">Featured Products</h2>
          <div className="absolute -bottom-2 left-0 w-1/2 h-1 bg-amber-800 dark:bg-amber-600"></div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleScroll("left")}
            disabled={scrollPosition <= 0}
            className="rounded-full"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Scroll left</span>
          </Button>
          <Button variant="outline" size="icon" onClick={() => handleScroll("right")} className="rounded-full">
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Scroll right</span>
          </Button>
        </div>
      </div>

      <div className="relative">
        <ScrollArea>
          <div id="featured-products-container" className="flex space-x-4 pb-4">
            {products.map((product) => (
              <div key={product.id} className="min-w-[250px] max-w-[250px]">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </div>
  )
}
