"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"
import { motion } from "framer-motion"
import { ArrowLeft, CreditCard, Truck, ShieldCheck } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { adminSupabase } from "@/lib/supabase"

const formSchema = z.object({
  fullName: z.string().min(2, {
    message: "Full name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  phone: z.string().min(10, {
    message: "Please enter a valid phone number.",
  }),
  address: z.string().min(5, {
    message: "Address must be at least 5 characters.",
  }),
  city: z.string().min(2, {
    message: "City must be at least 2 characters.",
  }),
  state: z.string().min(2, {
    message: "State must be at least 2 characters.",
  }),
  zipCode: z.string().min(5, {
    message: "Zip code must be at least 5 characters.",
  }),
  paymentMethod: z.enum(["credit_card", "paypal", "cash_on_delivery"]),
})

const cardFormSchema = z.object({
  cardNumber: z
    .string()
    .min(1, "Card number is required")
    .refine((val) => /^[0-9]{16}$/.test(val.replace(/\s/g, "")), {
      message: "Card number must be 16 digits",
    }),
  cardName: z
    .string()
    .min(2, "Name on card is required")
    .refine((val) => /^[A-Za-z\s]+$/.test(val), {
      message: "Name should only contain letters",
    }),
  expiryDate: z
    .string()
    .min(1, "Expiry date is required")
    .refine((val) => /^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(val), {
      message: "Expiry date must be in MM/YY format",
    })
    .refine(
      (val) => {
        const [month, year] = val.split("/")
        const expiry = new Date(2000 + Number.parseInt(year), Number.parseInt(month) - 1)
        const now = new Date()
        return expiry > now
      },
      {
        message: "Card has expired",
      },
    ),
  cvv: z
    .string()
    .min(1, "CVV is required")
    .refine((val) => /^[0-9]{3,4}$/.test(val), {
      message: "CVV must be 3 or 4 digits",
    }),
})

function formatCardNumber(value: string) {
  const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
  const matches = v.match(/\d{4,16}/g)
  const match = (matches && matches[0]) || ""
  const parts = []

  for (let i = 0, len = match.length; i < len; i += 4) {
    parts.push(match.substring(i, i + 4))
  }

  if (parts.length) {
    return parts.join(" ")
  } else {
    return value
  }
}

function formatExpiryDate(value: string) {
  const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")

  if (v.length >= 2) {
    return `${v.substring(0, 2)}/${v.substring(2, 4)}`
  }

  return v
}

const CARD_TYPES = {
  visa: /^4/,
  mastercard: /^5[1-5]/,
  amex: /^3[47]/,
  discover: /^6(?:011|5)/,
  generic: /^[0-9]{16}$/,
}

function getCardType(cardNumber: string) {
  const number = cardNumber.replace(/\s+/g, "")

  if (CARD_TYPES.visa.test(number)) return "Visa"
  if (CARD_TYPES.mastercard.test(number)) return "MasterCard"
  if (CARD_TYPES.amex.test(number)) return "American Express"
  if (CARD_TYPES.discover.test(number)) return "Discover"
  if (CARD_TYPES.generic.test(number)) return "Credit Card"

  return "Credit Card"
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [showCardDialog, setShowCardDialog] = useState(false)
  const [isCardProcessing, setIsCardProcessing] = useState(false)
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && items.length === 0) {
      const timer = setTimeout(() => {
        router.push("/cart")
      }, 300)

      return () => clearTimeout(timer)
    }
  }, [mounted, items.length, router])

  useEffect(() => {
    if (mounted && !user) {
      setRedirecting(true)
      const timer = setTimeout(() => {
        router.push("/login?redirect=/checkout")
      }, 1500)

      return () => clearTimeout(timer)
    }
  }, [mounted, user, router])

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: user?.email || "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      paymentMethod: "cash_on_delivery",
    },
  })

  const cardForm = useForm<z.infer<typeof cardFormSchema>>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: {
      cardNumber: "",
      cardName: "",
      expiryDate: "",
      cvv: "",
    },
  })

  const cardNumber = cardForm.watch("cardNumber")
  const cardType = useMemo(() => getCardType(cardNumber), [cardNumber])

  // Create order function with proper error handling and transaction-like behavior
  async function createOrderWithItems(orderData: any) {
    try {
      console.log("=== Starting Order Creation Process ===")
      
      // Validate required data
      if (!orderData.userId) {
        throw new Error("User ID is required")
      }
      if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
        throw new Error("Order items are required and must be an array")
      }
      if (!orderData.shippingDetails) {
        throw new Error("Shipping details are required")
      }
      if (!orderData.paymentMethod) {
        throw new Error("Payment method is required")
      }
      if (!orderData.totalAmount || isNaN(Number(orderData.totalAmount))) {
        throw new Error("Valid total amount is required")
      }

      console.log("Step 1: Data validation passed")

      // Step 1: Create the main order
      const orderToInsert = {
        user_id: orderData.userId,
        status: "pending",
        total_amount: Number(orderData.totalAmount),
        shipping_details: orderData.shippingDetails,
        payment_method: orderData.paymentMethod,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      console.log("Step 2: Creating main order...")
      const { data: order, error: orderError } = await adminSupabase
        .from("orders")
        .insert(orderToInsert)
        .select()
        .single()

      if (orderError) {
        console.error("❌ Error creating order:", orderError)
        throw new Error(`Failed to create order: ${orderError.message}`)
      }

      if (!order || !order.id) {
        throw new Error("Order was created but no ID was returned")
      }

      console.log("Step 3: Main order created successfully with ID:", order.id)

      // Step 2: Create order items using a single transaction
      const orderItems = orderData.items.map((item: any) => {
        if (!item.productId || !item.name || !item.price || !item.quantity) {
          throw new Error("Invalid order item data")
        }
        return {
          order_id: order.id,
          product_id: String(item.productId),
          name: String(item.name),
          price: Number(item.price),
          quantity: Number(item.quantity),
          created_at: new Date().toISOString()
        }
      })

      console.log("Step 4: Creating order items...")
      
      // Use a transaction to ensure all items are created or none
      const { data: insertedItems, error: itemsError } = await adminSupabase
        .from("order_items")
        .insert(orderItems)
        .select()

      if (itemsError) {
        console.error("❌ Error creating order items:", itemsError)

        // Rollback: Delete the order if items creation failed
        console.log("Step 5: Rolling back order creation...")
        try {
          await adminSupabase.from("orders").delete().eq("id", order.id)
          console.log("✅ Order rollback successful")
        } catch (rollbackError) {
          console.error("❌ Rollback failed:", rollbackError)
        }

        throw new Error(`Failed to create order items: ${itemsError.message}`)
      }

      if (!insertedItems || insertedItems.length === 0) {
        throw new Error("Order items were not created successfully")
      }

      console.log("Step 5: Order items created successfully")
      console.log("=== Order Creation Process Complete ===")

      return order
    } catch (error) {
      console.error("❌ Error in createOrderWithItems:", error)
      throw error
    }
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (items.length === 0) {
      toast({
        variant: "destructive",
        title: "Cart is empty",
        description: "Please add items to your cart before checking out.",
      })
      return
    }

    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please sign in to complete your order.",
      })
      router.push("/login?redirect=/checkout")
      return
    }

    if (values.paymentMethod === "credit_card") {
      setShowCardDialog(true)
      return
    }

    await processOrder(values)
  }

  async function processOrder(values: z.infer<typeof formSchema>) {
    console.log("=== Starting Order Processing ===")
    setIsSubmitting(true)

    try {
      // Validate cart and user first
      if (!items || items.length === 0) {
        throw new Error("Cart is empty")
      }

      if (!user) {
        throw new Error("User not authenticated")
      }

      console.log("Step 1: Validating cart and user - SUCCESS")

      // Prepare order data with proper mapping
      const orderData = {
        userId: user.id,
        items: items.map((item) => ({
          productId: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity),
        })),
        shippingDetails: {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          address: values.address,
          city: values.city,
          state: values.state,
          zipCode: values.zipCode,
        },
        paymentMethod: values.paymentMethod,
        totalAmount: Number(subtotal),
      }

      console.log("Step 2: Order data prepared:", orderData)

      // Create order and items
      console.log("Step 3: Creating order...")
      const order = await createOrderWithItems(orderData)
      
      if (!order || !order.id) {
        throw new Error("Failed to create order - no order ID returned")
      }
      
      console.log("Step 4: Order created successfully with ID:", order.id)

      // Clear cart after successful order creation
      console.log("Step 5: Clearing cart...")
      await clearCart()
      console.log("Step 6: Cart cleared successfully")

      // Prepare confirmation data
      const confirmationData = {
        orderId: order.id,
        items: orderData.items,
        shippingDetails: orderData.shippingDetails,
        paymentMethod: orderData.paymentMethod,
        totalAmount: orderData.totalAmount,
        orderDate: new Date().toLocaleDateString(),
      }

      console.log("Step 7: Storing confirmation data")
      sessionStorage.setItem("orderConfirmation", JSON.stringify(confirmationData))

      // Show success message
      toast({
        title: "Order placed successfully!",
        description: `Your order #${order.id} has been confirmed.`,
      })

      // Navigate to confirmation page
      console.log("Step 8: Navigating to confirmation page...")
      router.push(`/checkout/confirmation?orderId=${order.id}`)
      router.refresh() // Force a refresh to ensure the confirmation page loads with new data
    } catch (error) {
      console.error("❌ Error processing order:", error)
      setIsSubmitting(false) // Make sure to reset submitting state on error
      
      toast({
        variant: "destructive",
        title: "Order failed",
        description: error instanceof Error ? error.message : "Please try again later.",
      })
    }
  }

  async function handleCardPayment(cardData: z.infer<typeof cardFormSchema>) {
    setIsCardProcessing(true)

    try {
      const cardNumber = cardData.cardNumber.replace(/\s+/g, "")
      const [expiryMonth, expiryYear] = cardData.expiryDate.split("/")

      console.log("Processing payment with:", {
        cardType: getCardType(cardNumber),
        lastFourDigits: cardNumber.slice(-4),
        expiryMonth,
        expiryYear,
      })

      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000))

      toast({
        title: "Payment successful",
        description: `Your ${getCardType(cardNumber)} ending in ${cardNumber.slice(-4)} has been charged PKR ${subtotal.toLocaleString()}.`,
      })

      setShowCardDialog(false)
      await processOrder(form.getValues())
    } catch (error) {
      console.error("Error processing card:", error)
      toast({
        variant: "destructive",
        title: "Payment failed",
        description: "There was an error processing your card. Please try again.",
      })
    } finally {
      setIsCardProcessing(false)
    }
  }

  if (!mounted) {
    return null
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/50">
            <ShieldCheck className="h-5 w-5 text-amber-800 dark:text-amber-500" />
            <AlertTitle className="text-amber-800 dark:text-amber-500">Authentication required</AlertTitle>
            <AlertDescription className="text-amber-700 dark:text-amber-400">
              Please sign in to complete your checkout. {redirecting && "Redirecting to login page..."}
            </AlertDescription>
          </Alert>
          <div className="flex justify-center mt-6">
            <Button
              onClick={() => router.push("/login?redirect=/checkout")}
              className="bg-gradient-to-r from-amber-700 to-amber-900 text-white hover:from-amber-800 hover:to-amber-950"
            >
              Sign in to continue
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Checkout</h1>
            <p className="text-gray-600 dark:text-gray-400">Complete your order securely</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto"
        >
          {/* Checkout Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 lg:p-8">
            <h2 className="text-xl font-semibold mb-6 text-center">Shipping Information</h2>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem className="sm:col-span-2">
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="john.doe@example.com" {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="123-456-7890" {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St" {...field} className="h-12" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="New York" {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input placeholder="NY" {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Zip Code</FormLabel>
                        <FormControl>
                          <Input placeholder="10001" {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Separator />

                <div>
                  <FormLabel className="text-lg font-medium mb-4 block text-center">Payment Method</FormLabel>
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value}
                            className="grid grid-cols-1 gap-4"
                          >
                            <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                              <RadioGroupItem value="credit_card" id="credit_card" />
                              <FormLabel
                                className="font-normal flex items-center cursor-pointer flex-1"
                                htmlFor="credit_card"
                              >
                                <CreditCard className="h-5 w-5 mr-3 text-blue-600" />
                                <span className="text-base">Credit Card</span>
                              </FormLabel>
                            </div>
                            <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                              <RadioGroupItem value="paypal" id="paypal" />
                              <FormLabel
                                className="font-normal flex items-center cursor-pointer flex-1"
                                htmlFor="paypal"
                              >
                                <div className="w-5 h-5 mr-3 bg-blue-600 rounded flex items-center justify-center">
                                  <span className="text-white text-xs font-bold">P</span>
                                </div>
                                <span className="text-base">PayPal</span>
                              </FormLabel>
                            </div>
                            <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                              <RadioGroupItem value="cash_on_delivery" id="cash_on_delivery" />
                              <FormLabel
                                className="font-normal flex items-center cursor-pointer flex-1"
                                htmlFor="cash_on_delivery"
                              >
                                <Truck className="h-5 w-5 mr-3 text-green-600" />
                                <span className="text-base">Cash on Delivery</span>
                              </FormLabel>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 text-lg bg-gradient-to-r from-amber-700 to-amber-900 text-white hover:from-amber-800 hover:to-amber-950"
                >
                  {isSubmitting ? "Placing Order..." : "Place Order"}
                </Button>
              </form>
            </Form>
          </div>

          {/* Order Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 lg:p-8 h-fit">
            <h2 className="text-xl font-semibold mb-6 text-center">Order Summary</h2>

            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <Image
                    src={item.image || "/placeholder.svg?height=60&width=60"}
                    alt={item.name}
                    width={60}
                    height={60}
                    className="rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{item.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">PKR {(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="space-y-3">
              <div className="flex justify-between text-base">
                <span>Subtotal</span>
                <span>PKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-base">
                <span>Tax</span>
                <span>PKR 0</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-amber-800 dark:text-amber-500">PKR {subtotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Credit Card Dialog */}
      <Dialog open={showCardDialog} onOpenChange={setShowCardDialog}>
        <DialogContent className="sm:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="text-center">Enter Card Details</DialogTitle>
            <DialogDescription className="text-center">
              Please enter your credit card information to complete the purchase.
            </DialogDescription>
          </DialogHeader>

          <Form {...cardForm}>
            <form onSubmit={cardForm.handleSubmit(handleCardPayment)} className="space-y-4 py-4">
              <FormField
                control={cardForm.control}
                name="cardNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Card Number</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          className="h-12"
                          {...field}
                          onChange={(e) => {
                            const formatted = formatCardNumber(e.target.value)
                            field.onChange(formatted)
                          }}
                        />
                        {cardNumber && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                            {cardType}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={cardForm.control}
                name="cardName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name on Card</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" className="h-12" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={cardForm.control}
                  name="expiryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry Date</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="MM/YY"
                          maxLength={5}
                          className="h-12"
                          {...field}
                          onChange={(e) => {
                            const formatted = formatExpiryDate(e.target.value)
                            field.onChange(formatted)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={cardForm.control}
                  name="cvv"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CVV</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="123"
                          maxLength={4}
                          type="password"
                          className="h-12"
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^0-9]/g, "")
                            field.onChange(value)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter className="pt-6 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCardDialog(false)}
                  type="button"
                  disabled={isCardProcessing}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isCardProcessing}
                  className="flex-1 bg-gradient-to-r from-amber-700 to-amber-900 text-white hover:from-amber-800 hover:to-amber-950"
                >
                  {isCardProcessing ? "Processing..." : `Pay PKR ${subtotal.toLocaleString()}`}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
