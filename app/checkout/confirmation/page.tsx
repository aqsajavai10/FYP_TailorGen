"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import {
  CheckCircle,
  Package,
  Truck,
  MapPin,
  Calendar,
  Phone,
  Mail,
  ArrowRight,
  Download,
  Share2,
  Home,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { adminSupabase } from "@/lib/supabase"

interface OrderItem {
  productId: string
  name: string
  price: number
  quantity: number
}

interface OrderData {
  orderId: string
  items: OrderItem[]
  shippingDetails: {
    fullName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zipCode: string
  }
  paymentMethod: string
  totalAmount: number
  orderDate: string
}

export default function OrderConfirmationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const [orderData, setOrderData] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("Loading order confirmation page...")
    console.log("Order ID from URL:", orderId)

    // Get order data from sessionStorage
    const storedOrderData = sessionStorage.getItem("orderConfirmation")
    console.log("Stored order data:", storedOrderData)

    if (storedOrderData) {
      try {
        const parsedData = JSON.parse(storedOrderData)
        console.log("Parsed order data:", parsedData)
        setOrderData(parsedData)
        setLoading(false)

        // Clear the stored data after loading
        sessionStorage.removeItem("orderConfirmation")
      } catch (error) {
        console.error("Error parsing order data:", error)
        setLoading(false)
        router.push("/") // Redirect to home if there's an error
      }
    } else if (orderId) {
      console.log("No stored data, fetching order data for ID:", orderId)
      // Fetch order data from the database
      const fetchOrderData = async () => {
        try {
          const { data: order, error: orderError } = await adminSupabase
            .from("orders")
            .select(`
              *,
              order_items (
                product_id,
                name,
                price,
                quantity
              )
            `)
            .eq("id", orderId)
            .single()

          if (orderError) throw orderError

          if (order) {
            const confirmationData = {
              orderId: order.id,
              items: order.order_items.map((item: any) => ({
                productId: item.product_id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
              })),
              shippingDetails: order.shipping_details,
              paymentMethod: order.payment_method,
              totalAmount: order.total_amount,
              orderDate: new Date(order.created_at).toLocaleDateString(),
            }
            setOrderData(confirmationData)
          }
        } catch (error) {
          console.error("Error fetching order:", error)
          router.push("/")
        } finally {
          setLoading(false)
        }
      }

      fetchOrderData()
    } else {
      console.log("No order ID found, redirecting to home")
      router.push("/")
    }
  }, [orderId, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800"></div>
      </div>
    )
  }

  if (!orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Order not found</h1>
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </div>
    )
  }

  const estimatedDelivery = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-4"
          >
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
          </motion.div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Order Confirmed!</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            Thank you for your purchase. Your order has been successfully placed.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>Order #{orderData.orderId}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Placed on {orderData.orderDate}</span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-600" />
                  Order Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <Badge
                    variant="secondary"
                    className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  >
                    Confirmed
                  </Badge>
                  <span className="text-sm text-gray-500">Estimated delivery: {estimatedDelivery}</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Order confirmed</span>
                    <span className="text-xs text-gray-500 ml-auto">{orderData.orderDate}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                    <span className="text-sm text-gray-500">Processing</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                    <span className="text-sm text-gray-500">Shipped</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                    <span className="text-sm text-gray-500">Delivered</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orderData.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <Image
                        src="/placeholder.svg?height=80&width=80"
                        alt={item.name}
                        width={80}
                        height={80}
                        className="rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium">{item.name}</h3>
                        <div className="text-sm text-gray-500 space-y-1">
                          <p>Quantity: {item.quantity}</p>
                          <p>Price: PKR {item.price.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">PKR {(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-600" />
                  Shipping Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">{orderData.shippingDetails.fullName}</p>
                  <p className="text-gray-600 dark:text-gray-400">{orderData.shippingDetails.address}</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {orderData.shippingDetails.city}, {orderData.shippingDetails.state}{" "}
                    {orderData.shippingDetails.zipCode}
                  </p>
                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Phone className="w-4 h-4" />
                      {orderData.shippingDetails.phone}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Mail className="w-4 h-4" />
                      {orderData.shippingDetails.email}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary & Actions */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>PKR {orderData.totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-green-600">Free</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>PKR 0</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-amber-800 dark:text-amber-500">
                      PKR {orderData.totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 mt-2">Payment Method: {orderData.paymentMethod}</div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>What's Next?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full">
                  <Link href="/orders">
                    Track Your Order
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>

                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download Invoice
                </Button>

                <Button variant="outline" className="w-full">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Order
                </Button>

                <Separator />

                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-amber-700 to-amber-900 text-white hover:from-amber-800 hover:to-amber-950"
                >
                  <Link href="/">
                    <Home className="w-4 h-4 mr-2" />
                    Continue Shopping
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Customer Support */}
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <p className="text-gray-600 dark:text-gray-400">
                    If you have any questions about your order, our customer support team is here to help.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-amber-600" />
                      <span>+92 300 1234567</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-amber-600" />
                      <span>support@tailorgen.com</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
