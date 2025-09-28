"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import { useToast } from "@/components/ui/use-toast"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { supabase } from "@/lib/supabase"

// Define the coupon interface
interface Coupon {
  id: string
  code: string
  discount_type: "percentage" | "fixed"
  discount_value: number
  min_purchase: number
  max_discount: number | null
  is_active: boolean
  end_date: string | null
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, totalPrice } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null)
  const [discount, setDiscount] = useState(0)
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)

  // Calculate discount based on the applied coupon
  useEffect(() => {
    if (!appliedCoupon) {
      setDiscount(0)
      return
    }

    let calculatedDiscount = 0

    if (appliedCoupon.discount_type === "percentage") {
      calculatedDiscount = totalPrice * (appliedCoupon.discount_value / 100)

      // Apply max discount if set
      if (appliedCoupon.max_discount && calculatedDiscount > appliedCoupon.max_discount) {
        calculatedDiscount = appliedCoupon.max_discount
      }
    } else if (appliedCoupon.discount_type === "fixed") {
      calculatedDiscount = appliedCoupon.discount_value

      // Don't apply more discount than the total
      if (calculatedDiscount > totalPrice) {
        calculatedDiscount = totalPrice
      }
    }

    setDiscount(calculatedDiscount)
  }, [appliedCoupon, totalPrice])

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast({
        title: "Empty coupon code",
        description: "Please enter a coupon code",
        variant: "destructive",
      })
      return
    }

    setIsApplyingCoupon(true)

    try {
      // Check if the coupon exists and is valid
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", couponCode.toUpperCase())
        .eq("is_active", true)
        .single()

      if (error) {
        console.error("Error fetching coupon:", error)
        toast({
          title: "Invalid coupon",
          description: "The coupon code you entered does not exist",
          variant: "destructive",
        })
        setAppliedCoupon(null)
        return
      }

      const coupon = data as Coupon

      // Check if coupon is expired
      if (coupon.end_date && new Date(coupon.end_date) < new Date()) {
        toast({
          title: "Expired coupon",
          description: "This coupon has expired",
          variant: "destructive",
        })
        setAppliedCoupon(null)
        return
      }

      // Check minimum purchase requirement
      if (totalPrice < coupon.min_purchase) {
        toast({
          title: "Minimum purchase not met",
          description: `This coupon requires a minimum purchase of PKR ${coupon.min_purchase.toFixed(2)}`,
          variant: "destructive",
        })
        setAppliedCoupon(null)
        return
      }

      // Apply the coupon
      setAppliedCoupon(coupon)

      // Show success message
      const discountText =
        coupon.discount_type === "percentage" ? `${coupon.discount_value}%` : `PKR ${coupon.discount_value.toFixed(2)}`

      toast({
        title: "Coupon applied",
        description: `${discountText} discount has been applied to your order`,
        variant: "default",
      })
    } catch (error) {
      console.error("Error applying coupon:", error)
      toast({
        title: "Error",
        description: "An error occurred while applying the coupon",
        variant: "destructive",
      })
      setAppliedCoupon(null)
    } finally {
      setIsApplyingCoupon(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode("")
    setDiscount(0)
    toast({
      title: "Coupon removed",
      description: "The coupon has been removed from your order",
      variant: "default",
    })
  }

  const handleCheckout = () => {
    if (items.length === 0) {
      toast({
        variant: "destructive",
        title: "Empty cart",
        description: "Your cart is empty. Add some items before checking out.",
      })
      return
    }

    if (!user) {
      // Redirect to login if user is not authenticated
      router.push("/login?redirect=/checkout")
    } else {
      // Add a small delay to ensure navigation works properly
      setTimeout(() => {
        // Pass the applied coupon to checkout if needed
        const checkoutParams = new URLSearchParams()
        if (appliedCoupon) {
          checkoutParams.append("coupon", appliedCoupon.id)
        }

        const checkoutUrl = `/checkout${checkoutParams.toString() ? `?${checkoutParams.toString()}` : ""}`
        router.push(checkoutUrl)
      }, 100)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container max-w-5xl py-8 md:py-12 px-4 mx-auto">
        <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-muted rounded-full p-6 mb-4"
          >
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
          </motion.div>
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-xl font-medium mb-2"
          >
            Your cart is empty
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground mb-6 max-w-md"
          >
            Looks like you haven't added anything to your cart yet.
          </motion.p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Button asChild size="lg" className="bg-amber-800 hover:bg-amber-900 text-white">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="container max-w-5xl py-8 md:py-12 px-4 mx-auto">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="overflow-hidden shadow-md">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="text-lg">Cart Items ({items.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <AnimatePresence initial={false}>
                <ul className="divide-y">
                  {items.map((item) => (
                    <motion.li
                      key={`${item.id}-${item.size || ""}-${item.color || ""}`}
                      className="p-4 first:pt-4 last:pb-4"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      layout
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-muted/20">
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            fill
                            className="object-contain p-2"
                          />
                        </div>
                        <div className="flex-1 space-y-1">
                          <h3 className="font-medium">{item.name}</h3>
                          <p className="text-sm text-muted-foreground">PKR {item.price.toFixed(2)}</p>
                          {item.size && <p className="text-sm text-muted-foreground">Size: {item.size}</p>}
                          {item.color && <p className="text-sm text-muted-foreground">Color: {item.color}</p>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full transition-all duration-200 hover:bg-primary/10"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full transition-all duration-200 hover:bg-primary/10"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">PKR {(item.price * item.quantity).toFixed(2)}</div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </AnimatePresence>
            </CardContent>
            <CardFooter className="flex flex-wrap items-center justify-between gap-4 border-t p-4 md:p-6 bg-muted/30">
              <Button variant="outline" onClick={clearCart} size="sm">
                Clear Cart
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div>
          <Card className="overflow-hidden shadow-md sticky top-20">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>PKR {totalPrice.toFixed(2)}</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-green-600">
                    <span className="flex items-center">
                      Discount
                      <span className="text-xs ml-2 bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        {appliedCoupon.code}
                      </span>
                    </span>
                    <span>-PKR {discount.toFixed(2)}</span>
                  </div>
                )}

                <Separator />

                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span className="text-amber-800">PKR {(totalPrice - discount).toFixed(2)}</span>
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-green-50 p-2 rounded-md">
                    <div className="text-sm text-green-700">
                      <span className="font-medium">{appliedCoupon.code}</span> applied
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveCoupon}
                      className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      disabled={isApplyingCoupon}
                      className="uppercase"
                    />
                    <Button variant="outline" onClick={handleApplyCoupon} disabled={!couponCode || isApplyingCoupon}>
                      {isApplyingCoupon ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Applying...
                        </>
                      ) : (
                        "Apply"
                      )}
                    </Button>
                  </div>
                )}

                <Button
                  className="w-full bg-amber-800 hover:bg-amber-900 text-white"
                  onClick={handleCheckout}
                  size="lg"
                >
                  Checkout{" "}
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
