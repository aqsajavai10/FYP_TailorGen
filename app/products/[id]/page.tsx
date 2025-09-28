"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, ArrowLeft, ChevronLeft, ChevronRight, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"
import { useCart } from "@/contexts/cart-context"
import { supabase } from "@/lib/supabase"
import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  images?: string[]
  category_id: string
  stock: number
}

export default function ProductDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const { addItem } = useCart()
  const { toast } = useToast()
  const [fetchError, setFetchError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        setFetchError(null)
        console.log("Fetching product with ID:", productId)

        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          // Use placeholder data if Supabase is not configured
          setTimeout(() => {
            const placeholderProduct = {
              id: productId,
              name: "Sample Product",
              description:
                "This is a sample product description. This product would normally be fetched from the database, but since Supabase is not configured, we're showing this placeholder.",
              price: 99.99,
              image: "/placeholder.svg?height=600&width=600",
              images: [
                "/placeholder.svg?height=600&width=600",
                "/placeholder.svg?height=600&width=600&text=Image+2",
                "/placeholder.svg?height=600&width=600&text=Image+3",
              ],
              category_id: "sample-category",
              stock: 10,
            }
            setProduct(placeholderProduct)
            setLoading(false)
          }, 500)
          return
        }

        // Add error handling and retry logic for network issues
        let retries = 3
        let success = false
        let data = null
        let error = null

        while (retries > 0 && !success) {
          try {
            const response = await supabase.from("products").select("*").eq("id", productId).single()
            data = response.data
            error = response.error

            if (error) {
              console.error(`Attempt failed, retries left: ${retries - 1}`, error)
              retries--
              if (retries > 0) {
                // Wait before retrying (exponential backoff)
                await new Promise((resolve) => setTimeout(resolve, (3 - retries) * 1000))
              }
            } else {
              success = true
            }
          } catch (e) {
            console.error(`Network error, retries left: ${retries - 1}`, e)
            retries--
            if (retries > 0) {
              // Wait before retrying
              await new Promise((resolve) => setTimeout(resolve, (3 - retries) * 1000))
            }
          }
        }

        if (error) {
          console.error("Error fetching product after all retries:", error)
          setFetchError("Failed to load product. Please try again later.")
          throw error
        }

        console.log("Product data:", data)
        if (data) {
          setProduct(data)
        } else {
          // Product not found
          setProduct(null)
        }
      } catch (error) {
        console.error("Error fetching product:", error)
        setFetchError("Failed to load product details. Please try again later.")
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load product details",
        })
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProduct()
    }
  }, [productId, toast])

  const handleAddToCart = () => {
    if (!product) return

    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      },
      quantity,
    )

    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart successfully`,
      variant: "default",
    })
  }

  const incrementQuantity = () => {
    if (product && quantity < (product.stock || 10)) {
      setQuantity(quantity + 1)
    }
  }

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1)
    }
  }

  const nextImage = () => {
    if (product && product.images && product.images.length > 0) {
      setCurrentImageIndex((prevIndex) => (prevIndex === product.images!.length - 1 ? 0 : prevIndex + 1))
    }
  }

  const prevImage = () => {
    if (product && product.images && product.images.length > 0) {
      setCurrentImageIndex((prevIndex) => (prevIndex === 0 ? product.images!.length - 1 : prevIndex - 1))
    }
  }

  const selectImage = (index: number) => {
    setCurrentImageIndex(index)
  }

  if (loading) {
    return (
      <div className="max-w-[90%] mx-auto py-8">
        <div className="flex items-center mb-6">
          <Skeleton className="h-10 w-24" />
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="flex gap-2">
              {[1, 2, 3].map((_, i) => (
                <Skeleton key={i} className="h-20 w-20 rounded-md" />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="pt-4">
              <Skeleton className="h-10 w-32" />
            </div>
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="max-w-[90%] mx-auto py-8">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <h2 className="text-xl font-medium mb-4">Error Loading Product</h2>
          <p className="text-muted-foreground mb-6">{fetchError}</p>
          <Button asChild>
            <Link href="/products">Back to Products</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-[90%] mx-auto py-8">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <h2 className="text-xl font-medium mb-4">Product not found</h2>
          <p className="text-muted-foreground mb-6">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/products">Back to Products</Link>
          </Button>
        </div>
      </div>
    )
  }

  // Get product images array
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.image || "/placeholder.svg?height=600&width=600"]

  const currentImage = productImages[currentImageIndex]

  return (
    <div className="max-w-[90%] mx-auto py-8">
      <Button variant="ghost" asChild className="mb-6 group">
        <Link href="/products">
          <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Products
        </Link>
      </Button>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <motion.div
            className="relative aspect-square overflow-hidden rounded-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Image
              src={currentImage || "/placeholder.svg?height=600&width=600"}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </motion.div>

          {productImages.length > 1 && (
            <div className="flex justify-center items-center gap-4 mt-2">
              <Button
                variant="ghost"
                size="icon"
                className="bg-black/30 text-white hover:bg-black/50 rounded-full h-10 w-10"
                onClick={prevImage}
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="bg-black/30 text-white hover:bg-black/50 rounded-full h-10 w-10"
                onClick={nextImage}
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <motion.h1
            className="text-3xl font-bold"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {product.name}
          </motion.h1>

          <motion.p
            className="text-2xl font-bold mt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            ${product.price.toFixed(2)}
          </motion.p>

          <Separator className="my-6" />

          <motion.div
            className="prose prose-sm max-w-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <p>{product.description}</p>
          </motion.div>

          <motion.div
            className="mt-8 space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                onClick={decrementQuantity}
                disabled={quantity <= 1}
                className="rounded-full h-10 w-10"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={incrementQuantity}
                disabled={quantity >= (product.stock || 10)}
                className="rounded-full h-10 w-10"
              >
                <Plus className="h-4 w-4" />
              </Button>

              <span className="ml-4 text-sm text-muted-foreground">
                {product.stock ? `${product.stock} available` : "Out of stock"}
              </span>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleAddToCart}
              disabled={!product.stock || product.stock <= 0}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>

            {(!product.stock || product.stock <= 0) && <p className="text-destructive text-sm">Out of stock</p>}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
