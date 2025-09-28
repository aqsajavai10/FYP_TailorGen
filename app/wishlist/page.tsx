"use client"

import { useEffect, useState } from "react"
import { useWishlist } from "@/contexts/wishlist-context"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Heart, Trash2, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/contexts/cart-context"
import Image from "next/image"
import Link from "next/link"

export default function WishlistPage() {
  const { items, loading, removeItem } = useWishlist()
  const { user } = useAuth()
  const { addItem } = useCart()
  const router = useRouter()
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    if (!user && isClient) {
      router.push("/login?redirect=/wishlist")
    }
  }, [user, router, isClient])

  const handleRemoveFromWishlist = async (productId: string) => {
    await removeItem(productId)
  }

  const handleAddToCart = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    })
  }

  if (!isClient) {
    return null
  }

  if (!user) {
    return null
  }

  return (
    <div className="container py-8 px-4 md:py-12 md:px-6 mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-2 mb-6">
          <Heart className="h-6 w-6 text-red-500" />
          <h1 className="text-2xl font-bold">My Wishlist</h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-square w-full rounded-lg" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 p-6 rounded-full mb-4">
              <Heart className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-medium mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              Save your favorite items to your wishlist and they'll appear here.
            </p>
            <Button
              onClick={() => router.push("/products")}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            >
              Explore Products
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group"
              >
                <Card className="overflow-hidden h-full transition-all duration-300 hover:shadow-lg border border-border/40 hover:border-primary/20">
                  <div className="relative aspect-square overflow-hidden">
                    <motion.div
                      whileHover={{ scale: 1.08 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="h-full w-full"
                    >
                      <Link href={`/products/${item.products.id}`}>
                        <Image
                          src={item.products.image || "/placeholder.svg?height=300&width=300"}
                          alt={item.products.name}
                          fill
                          className="object-cover"
                        />
                      </Link>
                    </motion.div>

                    <div className="absolute inset-x-0 bottom-0 flex justify-center p-2">
                      <Button
                        className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-md transition-all duration-200 hover:shadow-lg"
                        onClick={() => handleAddToCart(item.products)}
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>

                  <CardContent className="p-4 bg-gradient-to-r from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
                    <Link href={`/products/${item.products.id}`}>
                      <h3 className="font-medium line-clamp-1 group-hover:text-blue-600 transition-colors duration-200">
                        {item.products.name}
                      </h3>
                    </Link>
                    {item.products.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1 h-10">
                        {item.products.description}
                      </p>
                    )}
                  </CardContent>

                  <CardFooter className="p-4 pt-0 flex items-center justify-between bg-gradient-to-r from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
                    <p className="font-bold text-lg text-gradient bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      ${item.products.price.toFixed(2)}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-600 hover:bg-red-100/50"
                      onClick={() => handleRemoveFromWishlist(item.product_id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
