"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { ShoppingCart, Heart, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/contexts/cart-context"
import { useWishlist } from "@/contexts/wishlist-context"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"

interface ProductCardProps {
  product: {
    id: string
    name: string
    description?: string
    price: number
    discount_price?: number
    image: string
    category_id?: string
    stock?: number
    featured?: boolean
  }
  index?: number
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart()
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isItemInWishlist } = useWishlist()
  const { user } = useAuth()
  const router = useRouter()
  const [isHovered, setIsHovered] = useState(false)
  const [isFavorite, setIsFavorite] = useState(isItemInWishlist(product.id))
  const { toast } = useToast()
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setIsAddingToCart(true)

    // Add the item to cart immediately with quantity 1
    await addItem(
      {
        id: product.id,
        name: product.name,
        price: product.discount_price || product.price,
        image: product.image,
      },
      1,
    )

    // Use toast notification
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart successfully`,
      variant: "default",
    })

    // Reset the animation state after a short delay
    setTimeout(() => setIsAddingToCart(false), 300)
  }

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your wishlist",
        variant: "destructive",
      })
      router.push("/login?redirect=/wishlist")
      return
    }

    setIsFavorite(!isFavorite)

    if (isFavorite) {
      await removeFromWishlist(product.id)
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist`,
      })
    } else {
      await addToWishlist(product.id)
      toast({
        title: "Added to wishlist",
        description: `${product.name} has been added to your wishlist`,
      })
    }
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    router.push(`/products/${product.id}`)
  }

  const hasDiscount = product.discount_price && product.discount_price < product.price

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: "easeOut" }}
      className="w-full h-full"
      whileHover={{ y: -5 }}
    >
      <Card
        className="overflow-hidden h-[380px] w-full transition-all duration-300 hover:shadow-lg border border-border/40 hover:border-primary/20 group flex flex-col"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link href={`/products/${product.id}`} className="block flex-grow flex flex-col">
          <div className="relative w-full h-[200px] overflow-hidden bg-gradient-to-br from-muted/50 to-muted/10">
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
                className="relative w-full h-full"
              >
                <Image
                  src={product.image || "/placeholder.svg?height=300&width=300"}
                  alt={product.name}
                  fill
                  className="object-contain p-4 transition-transform duration-300"
                />
              </motion.div>
            </div>

            {product.featured && (
              <Badge className="absolute top-2 left-2 bg-gradient-to-r from-amber-700 to-amber-900 text-white z-10 shadow-md animate-pulse-slow">
                Featured
              </Badge>
            )}

            {hasDiscount && <Badge className="absolute top-2 right-2 bg-red-500 text-white z-10 shadow-md">Sale</Badge>}

            <motion.div
              className="absolute top-2 right-2 z-10"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: isHovered || isFavorite ? 1 : 0,
                scale: isHovered || isFavorite ? 1 : 0.8,
              }}
              transition={{ duration: 0.2 }}
            >
              <Button
                variant="ghost"
                size="icon"
                className={`rounded-full glass shadow-sm ${
                  isFavorite ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-foreground"
                }`}
                onClick={handleToggleFavorite}
              >
                <motion.div animate={{ scale: isFavorite ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }}>
                  <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
                </motion.div>
              </Button>
            </motion.div>

            <div className="absolute bottom-2 right-2 z-10">
              <Button
                variant="secondary"
                size="icon"
                className={`transition-all duration-300 ${
                  isHovered ? "bg-white text-primary" : "bg-white/80 text-primary/90"
                }`}
                onClick={handleQuickView}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <CardContent className="p-3 flex-grow flex flex-col">
            <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors duration-200">
              {product.name}
            </h3>
            {product.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-1 mb-2">{product.description}</p>
            )}

            <div className="mt-auto mb-2">
              <Button
                className={`w-full transition-all duration-300 ${
                  isHovered ? "bg-gradient-to-r from-amber-700 to-amber-900" : "bg-amber-800"
                } text-white`}
                onClick={handleAddToCart}
                size="sm"
                disabled={isAddingToCart}
              >
                <motion.div
                  animate={isAddingToCart ? { scale: [1, 0.8, 1] } : {}}
                  transition={{ duration: 0.3 }}
                  className="flex items-center"
                >
                  <ShoppingCart className="mr-1 h-3 w-3" />
                  {isAddingToCart ? "Added!" : "Add to Cart"}
                </motion.div>
              </Button>
            </div>
          </CardContent>

          <CardFooter className="p-3 pt-0 flex items-center justify-between">
            <div>
              {hasDiscount ? (
                <div className="flex flex-col">
                  <motion.p
                    className="font-bold text-sm text-amber-800 dark:text-amber-500"
                    whileHover={{ scale: 1.05 }}
                  >
                    PKR {product.discount_price?.toFixed(2)}
                  </motion.p>
                  <motion.p className="text-xs text-muted-foreground line-through">
                    PKR {product.price.toFixed(2)}
                  </motion.p>
                </div>
              ) : (
                <motion.p className="font-bold text-sm text-amber-800 dark:text-amber-500" whileHover={{ scale: 1.05 }}>
                  PKR {product.price.toFixed(2)}
                </motion.p>
              )}
            </div>

            {product.stock !== undefined && product.stock <= 5 && product.stock > 0 && (
              <Badge variant="outline" className="text-amber-600 border-amber-600 text-xs animate-pulse">
                Only {product.stock} left
              </Badge>
            )}
            {product.stock === 0 && (
              <Badge variant="outline" className="text-destructive border-destructive text-xs">
                Out of stock
              </Badge>
            )}
          </CardFooter>
        </Link>
      </Card>
    </motion.div>
  )
}
