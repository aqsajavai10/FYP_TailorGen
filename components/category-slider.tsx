"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { supabase } from "@/lib/supabase"
import ProductCard from "@/components/product-card"
import AutoSlider from "@/components/auto-slider"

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

interface CategorySliderProps {
  categoryId: string
  categoryName: string
}

export default function CategorySlider({ categoryId, categoryName }: CategorySliderProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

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
            image: "/images/bags-placeholder.png",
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

  if (loading) {
    return (
      <div className="flex gap-6 overflow-x-auto pb-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="min-w-[280px] w-[280px] h-[350px] rounded-lg flex-shrink-0" />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-8 bg-muted/20 rounded-lg">
        <p className="text-muted-foreground">No products found in this category</p>
        <Button variant="link" asChild className="mt-2">
          <Link href={`/categories/${categoryId}`}>Browse all {categoryName} products</Link>
        </Button>
      </div>
    )
  }

  return (
    <AutoSlider interval={7000}>
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </AutoSlider>
  )
}
