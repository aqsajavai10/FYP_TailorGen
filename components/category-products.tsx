"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronLeft, ChevronRight } from "lucide-react"
import ProductCard from "@/components/product-card"

interface Product {
  id: string
  name: string
  price: number
  image: string
  description?: string
  category_id: string
  stock?: number
  featured?: boolean
}

interface CategoryProductsProps {
  categoryId: string
  categoryName: string
}

export default function CategoryProducts({ categoryId, categoryName }: CategoryProductsProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const [autoRotate, setAutoRotate] = useState(true)
  const autoRotateIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)

        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          // Use placeholder data if Supabase is not configured
          const placeholders = Array.from({ length: 5 }, (_, i) => ({
            id: `${categoryId}-product-${i}`,
            name: `${categoryName} Bag ${i + 1}`,
            description: `This is a sample bag in the ${categoryName} category.`,
            price: 19.99 + i * 10,
            image: "/placeholder.jpg",
            category_id: categoryId,
            stock: 10,
            featured: i === 0,
          }))
          setProducts(placeholders)
          setLoading(false)
          return
        }

        // Use anon key for public data like products
        const { data, error } = await supabase.from("products").select("*").eq("category_id", categoryId).limit(10)

        if (error) {
          console.error(`Error fetching products for category ${categoryId}:`, error)
          throw error
        }

        if (data && data.length > 0) {
          setProducts(data)
        } else {
          // If no products found, use placeholders
          const placeholders = Array.from({ length: 5 }, (_, i) => ({
            id: `${categoryId}-product-${i}`,
            name: `${categoryName} Bag ${i + 1}`,
            description: `This is a sample bag in the ${categoryName} category.`,
            price: 19.99 + i * 10,
            image: "/images/bags-placeholder.png",
            category_id: categoryId,
            stock: 10,
            featured: i === 0,
          }))
          setProducts(placeholders)
        }
      } catch (error) {
        console.error(`Error fetching products for category ${categoryId}:`, error)
        // Use placeholder data on error
        const placeholders = Array.from({ length: 5 }, (_, i) => ({
          id: `${categoryId}-product-${i}`,
          name: `${categoryName} Bag ${i + 1}`,
          description: `This is a sample bag in the ${categoryName} category.`,
          price: 19.99 + i * 10,
          image: "/images/bags-placeholder.png",
          category_id: categoryId,
          stock: 10,
          featured: i === 0,
        }))
        setProducts(placeholders)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [categoryId, categoryName])

  useEffect(() => {
    if (autoRotate && products.length > 4) {
      autoRotateIntervalRef.current = setInterval(() => {
        if (scrollContainerRef.current) {
          const container = scrollContainerRef.current
          const isAtEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 20

          if (isAtEnd) {
            // If at the end, smoothly scroll back to the beginning
            container.scrollTo({ left: 0, behavior: "smooth" })
          } else {
            // Otherwise, continue scrolling right
            scroll("right")
          }
        }
      }, 6000) // Auto-rotate every 6 seconds
    }

    return () => {
      if (autoRotateIntervalRef.current) {
        clearInterval(autoRotateIntervalRef.current)
      }
    }
  }, [autoRotate, products.length])

  const scroll = useCallback(
    (direction: "left" | "right") => {
      if (scrollContainerRef.current) {
        const { current } = scrollContainerRef
        const scrollAmount = direction === "left" ? -300 : 300

        // Check if we're at the beginning or end
        const isAtStart = current.scrollLeft <= 10
        const isAtEnd = current.scrollLeft + current.clientWidth >= current.scrollWidth - 20

        if (direction === "left" && isAtStart) {
          // If scrolling left at the beginning, loop to the end
          current.scrollTo({ left: current.scrollWidth, behavior: "smooth" })
        } else if (direction === "right" && isAtEnd) {
          // If scrolling right at the end, loop to the beginning
          current.scrollTo({ left: 0, behavior: "smooth" })
        } else {
          // Normal scrolling
          current.scrollBy({ left: scrollAmount, behavior: "smooth" })
        }

        // Reset the auto-rotation timer when manually scrolling
        if (autoRotateIntervalRef.current) {
          clearInterval(autoRotateIntervalRef.current)
          autoRotateIntervalRef.current = setInterval(() => {
            if (scrollContainerRef.current) {
              const container = scrollContainerRef.current
              const isAtEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 20

              if (isAtEnd) {
                container.scrollTo({ left: 0, behavior: "smooth" })
              } else {
                scroll("right")
              }
            }
          }, 6000)
        }
      }
    },
    [autoRotate],
  )

  if (loading) {
    return (
      <div className="relative">
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="min-w-[250px] h-[350px] rounded-lg flex-shrink-0" />
          ))}
        </div>
      </div>
    )
  }

  if (products.length === 0) {
    return null
  }

  return (
    <div className="relative group" onMouseEnter={() => setAutoRotate(false)} onMouseLeave={() => setAutoRotate(true)}>
      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar scroll-smooth snap-x scroll-behavior-smooth"
      >
        {products.map((product, index) => (
          <div key={product.id} className="min-w-[280px] w-[280px] h-[350px] flex-shrink-0 snap-center">
            <ProductCard product={product} index={index} />
          </div>
        ))}
      </div>

      {/* Navigation buttons */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-0 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm text-foreground rounded-full h-10 w-10 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 -ml-5 z-10"
        onClick={() => scroll("left")}
        aria-label="Scroll left"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="absolute right-0 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm text-foreground rounded-full h-10 w-10 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 -mr-5 z-10"
        onClick={() => scroll("right")}
        aria-label="Scroll right"
      >
        <ChevronRight className="h-6 w-6" />
      </Button>
    </div>
  )
}
