"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase"
import ProductCard from "@/components/product-card"
import { Skeleton } from "@/components/ui/skeleton"

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category_id: string
  stock: number
  featured: boolean
}

interface Category {
  id: string
  name: string
  description: string
}

export default function CategoryPage() {
  const params = useParams()
  const categoryId = params.categoryId as string
  const [products, setProducts] = useState<Product[]>([])
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategoryAndProducts = async () => {
      try {
        setLoading(true)

        // Fetch category details
        const { data: categoryData, error: categoryError } = await supabase
          .from("categories")
          .select("*")
          .eq("id", categoryId)
          .single()

        if (categoryError) {
          console.error("Error fetching category:", categoryError)
          // Use placeholder category
          setCategory({
            id: categoryId,
            name: "Sample Category",
            description: "Browse our collection of products in this category",
          })
        } else {
          setCategory(categoryData)
        }

        // Fetch products in this category
        const { data: productsData, error: productsError } = await supabase
          .from("products")
          .select("*")
          .eq("category_id", categoryId)

        if (productsError) {
          console.error("Error fetching products:", productsError)
          // Use placeholder products
          const placeholders = Array.from({ length: 6 }, (_, i) => ({
            id: `${categoryId}-product-${i}`,
            name: `Product ${i + 1}`,
            description: `This is a sample product in this category.`,
            price: 19.99 + i * 10,
            image: "/placeholder.svg?height=300&width=300",
            category_id: categoryId,
            stock: 10,
            featured: i === 0,
          }))
          setProducts(placeholders)
        } else {
          setProducts(productsData || [])
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        // Use placeholder data on error
        setCategory({
          id: categoryId,
          name: "Sample Category",
          description: "Browse our collection of products in this category",
        })
        const placeholders = Array.from({ length: 6 }, (_, i) => ({
          id: `${categoryId}-product-${i}`,
          name: `Product ${i + 1}`,
          description: `This is a sample product in this category.`,
          price: 19.99 + i * 10,
          image: "/placeholder.svg?height=300&width=300",
          category_id: categoryId,
          stock: 10,
          featured: i === 0,
        }))
        setProducts(placeholders)
      } finally {
        setLoading(false)
      }
    }

    if (categoryId) {
      fetchCategoryAndProducts()
    }
  }, [categoryId])

  if (loading) {
    return (
      <div className="container py-8 px-4 md:py-12 md:px-6 mx-auto">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8 px-4 md:py-12 md:px-6 mx-auto">
      {category && (
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
          <p className="text-muted-foreground">{category.description}</p>
        </div>
      )}

      {products.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-medium mb-2">No products found</h2>
          <p className="text-muted-foreground">We couldn't find any products in this category at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}
