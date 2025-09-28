"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { supabase } from "@/lib/supabase"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface Category {
  id: string
  name: string
  image: string
  description: string
}

export default function CategoryGrid() {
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
              id: "backpacks",
              name: "Backpacks",
              image: "/placeholder.jpg",
              description: "Durable backpacks for everyday use",
            },
            {
              id: "handbags",
              name: "Handbags",
              image: "/placeholder.jpg",
              description: "Stylish handbags for any occasion",
            },
            {
              id: "messenger",
              name: "Messenger Bags",
              image: "/images/bags-placeholder.png",
              description: "Practical messenger bags for work and travel",
            },
          ]
          setCategories(placeholders)
          setLoading(false)
          return
        }

        const { data, error } = await supabase.from("categories").select("*")

        if (error) throw error

        if (data && data.length > 0) {
          setCategories(data)
        } else {
          // If no categories found, use placeholders
          const placeholders = [
            {
              id: "backpacks",
              name: "Backpacks",
              image: "/images/bags-placeholder.png",
              description: "Durable backpacks for everyday use",
            },
            {
              id: "handbags",
              name: "Handbags",
              image: "/images/bags-placeholder.png",
              description: "Stylish handbags for any occasion",
            },
            {
              id: "messenger",
              name: "Messenger Bags",
              image: "/images/bags-placeholder.png",
              description: "Practical messenger bags for work and travel",
            },
          ]
          setCategories(placeholders)
        }
      } catch (error) {
        console.error("Error fetching categories:", error)
        // Use placeholder data on error
        const placeholders = [
          {
            id: "backpacks",
            name: "Backpacks",
            image: "/images/bags-placeholder.png",
            description: "Durable backpacks for everyday use",
          },
          {
            id: "handbags",
            name: "Handbags",
            image: "/images/bags-placeholder.png",
            description: "Stylish handbags for any occasion",
          },
          {
            id: "messenger",
            name: "Messenger Bags",
            image: "/images/bags-placeholder.png",
            description: "Practical messenger bags for work and travel",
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
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="aspect-[4/3] w-full rounded-lg" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 mx-auto">
      {categories.map((category, index) => (
        <motion.div
          key={category.id}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
        >
          <Link href={`/categories/${category.id}`}>
            <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-105 h-full border border-border/40 hover:border-primary/20">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
                  <Image
                    src={category.image || "/placeholder.jpg"}
                    alt={category.name}
                    fill
                    className="object-contain p-4"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                  <div className="p-4 sm:p-6 w-full">
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-1">{category.name}</h3>
                    <p className="text-white/80 text-sm line-clamp-2">{category.description}</p>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        </motion.div>
      ))}
    </div>
  )
}
