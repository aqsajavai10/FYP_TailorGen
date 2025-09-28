"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { supabase } from "@/lib/supabase"
import { Skeleton } from "@/components/ui/skeleton"

interface Category {
  id: string
  name: string
  image: string
  description: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true)
        console.log("Fetching categories for categories page...")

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
          ]
          setCategories(placeholders)
          setLoading(false)
          return
        }

        const { data, error } = await supabase.from("categories").select("*")

        if (error) {
          console.error("Error fetching categories:", error)
          throw error
        }

        console.log("Categories data from Supabase:", data)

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
      <div className="container py-12">
        <h1 className="text-2xl font-bold mb-6">Categories</h1>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index} className="overflow-hidden">
              <Skeleton className="h-40 w-full" />
              <CardContent className="p-4">
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[80%] py-12 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6 text-center">Categories</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 w-full">
        {categories.map((category) => (
          <Link key={category.id} href={`/categories/${category.id}`}>
            <Card className="overflow-hidden hover:shadow-md transition-all duration-300 hover:scale-105">
              <div className="relative h-40 w-full">
                <Image
                  src={category.image || "/placeholder.svg?height=300&width=300"}
                  alt={category.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <h3 className="text-xl font-bold text-white">{category.name}</h3>
                </div>
              </div>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
