"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import CategorySlider from "@/components/category-slider"

interface Category {
  id: string
  name: string
  image: string
  description: string
}

export default function CategoriesWithProducts() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)

        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          // Use placeholder data if Supabase is not configured
          const placeholders = [
            {
              id: "electronics",
              name: "Electronics",
              image: "/placeholder.svg?height=300&width=300",
              description: "Latest gadgets and electronic devices",
            },
            {
              id: "clothing",
              name: "Clothing",
              image: "/placeholder.svg?height=300&width=300",
              description: "Trendy fashion for all seasons",
            },
            {
              id: "home",
              name: "Home & Kitchen",
              image: "/placeholder.svg?height=300&width=300",
              description: "Everything you need for your home",
            },
            {
              id: "accessories",
              name: "Accessories",
              image: "/placeholder.svg?height=300&width=300",
              description: "Complete your look with our accessories",
            },
          ]
          setCategories(placeholders)
          setLoading(false)
          return
        }

        // Use anon key for public data like categories
        const { data, error } = await supabase.from("categories").select("*").order("created_at", { ascending: false })

        if (error) {
          console.error("Error fetching categories:", error)
          throw error
        }

        if (data && data.length > 0) {
          setCategories(data)
        } else {
          // If no categories found, use placeholders
          const placeholders = [
            {
              id: "electronics",
              name: "Electronics",
              image: "/placeholder.svg?height=300&width=300",
              description: "Latest gadgets and electronic devices",
            },
            {
              id: "clothing",
              name: "Clothing",
              image: "/placeholder.svg?height=300&width=300",
              description: "Trendy fashion for all seasons",
            },
            {
              id: "home",
              name: "Home & Kitchen",
              image: "/placeholder.svg?height=300&width=300",
              description: "Everything you need for your home",
            },
            {
              id: "accessories",
              name: "Accessories",
              image: "/placeholder.svg?height=300&width=300",
              description: "Complete your look with our accessories",
            },
          ]
          setCategories(placeholders)
        }
      } catch (error) {
        console.error("Error fetching categories:", error)
        // Use placeholder data on error
        const placeholders = [
          {
            id: "electronics",
            name: "Electronics",
            image: "/placeholder.svg?height=300&width=300",
            description: "Latest gadgets and electronic devices",
          },
          {
            id: "clothing",
            name: "Clothing",
            image: "/placeholder.svg?height=300&width=300",
            description: "Trendy fashion for all seasons",
          },
          {
            id: "home",
            name: "Home & Kitchen",
            image: "/placeholder.svg?height=300&width=300",
            description: "Everything you need for your home",
          },
          {
            id: "accessories",
            name: "Accessories",
            image: "/placeholder.svg?height=300&width=300",
            description: "Complete your look with our accessories",
          },
        ]
        setCategories(placeholders)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [])

  if (loading) {
    return (
      <div className="space-y-12">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-10 w-24" />
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="min-w-[280px] w-[280px] h-[350px] rounded-lg flex-shrink-0" />
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {categories.map((category) => (
        <section key={category.id} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight relative">
              {category.name}
              <span className="absolute -bottom-2 left-0 w-20 h-1 bg-gradient rounded-full"></span>
            </h2>
            <Button variant="outline" asChild className="transition-all duration-200 hover:bg-primary/5">
              <Link href={`/categories/${category.id}`}>View All</Link>
            </Button>
          </div>
          <CategorySlider categoryId={category.id} categoryName={category.name} />
        </section>
      ))}
    </div>
  )
}
