"use client"

import Link from "next/link"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle, ShoppingBag, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/contexts/cart-context"
import { motion } from "framer-motion"

export default function CheckoutSuccessPage() {
  const { items } = useCart()
  const router = useRouter()

  // Redirect to home if there are items (meaning no order was placed)
  useEffect(() => {
    if (items.length > 0) {
      router.push("/cart")
    }
  }, [items, router])

  return (
    <div className="container max-w-md py-12 px-4">
      <motion.div
        className="flex flex-col items-center justify-center text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.2,
            }}
          >
            <CheckCircle className="h-24 w-24 text-green-500" />
          </motion.div>
        </div>

        <h1 className="text-2xl font-bold mb-2">Order Placed Successfully!</h1>
        <p className="text-muted-foreground mb-8">
          Thank you for your purchase. We've received your order and will process it shortly. You'll receive a
          confirmation email with your order details.
        </p>

        <div className="space-y-4 w-full">
          <Button asChild className="w-full" size="lg">
            <Link href="/orders">
              View Your Orders
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>

          <Button asChild variant="outline" className="w-full">
            <Link href="/products">
              <ShoppingBag className="mr-2 h-4 w-4" />
              Continue Shopping
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
