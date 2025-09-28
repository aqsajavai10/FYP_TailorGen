"use client"

import { useEffect, useState } from "react"
import { supabase, adminSupabase } from "@/lib/supabase"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Order {
  id: string
  userId: string
  items: {
    productId: string
    name: string
    price: number
    quantity: number
  }[]
  shippingDetails: {
    fullName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zipCode: string
  }
  status: string
  totalAmount: number
  createdAt: any
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const { toast } = useToast()

  const fetchOrders = async () => {
    try {
      setLoading(true)

      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Use placeholder data if Supabase is not configured
        const placeholders = [
          {
            id: "order1",
            userId: "user1",
            items: [{ productId: "prod1", name: "Sample Product", price: 29.99, quantity: 2 }],
            shippingDetails: {
              fullName: "John Doe",
              email: "john@example.com",
              phone: "123-456-7890",
              address: "123 Main St",
              city: "New York",
              state: "NY",
              zipCode: "10001",
            },
            status: "pending",
            totalAmount: 59.98,
            createdAt: new Date(),
          },
        ]
        setOrders(placeholders)
        setLoading(false)
        return
      }

      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false })

      if (error) throw error

      setOrders(data || [])
    } catch (error) {
      console.error("Error fetching orders:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch orders",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Just update the local state for demo purposes
        setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)))

        toast({
          title: "Order updated",
          description: `Order status changed to ${newStatus}`,
        })
        return
      }

      const { error } = await adminSupabase
        .from("orders")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)

      if (error) throw error

      setOrders(orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order)))

      toast({
        title: "Order updated",
        description: `Order status changed to ${newStatus}`,
      })
    } catch (error) {
      console.error("Error updating order status:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update order status",
      })
    }
  }

  const filteredOrders = orders.filter(
    (order) =>
      order.shippingDetails?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A"

    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
      return date.toLocaleDateString() + " " + date.toLocaleTimeString()
    } catch (e) {
      return "Invalid date"
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Orders</h1>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Search by customer name or order ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
        <Button variant="outline" onClick={fetchOrders}>
          Refresh
        </Button>
      </div>

      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Loading orders...
                </TableCell>
              </TableRow>
            ) : filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  No orders found
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id.substring(0, 8)}</TableCell>
                  <TableCell>{order.shippingDetails?.fullName || "N/A"}</TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>PKR {order.totalAmount?.toFixed(2) || "0.00"}</TableCell>
                  <TableCell>
                    <Select
                      defaultValue={order.status || "pending"}
                      onValueChange={(value) => handleStatusChange(order.id, value)}
                    >
                      <SelectTrigger className="w-[130px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl">
                        <DialogHeader>
                          <DialogTitle>Order Details</DialogTitle>
                          <DialogDescription>Order ID: {selectedOrder?.id}</DialogDescription>
                        </DialogHeader>

                        {selectedOrder && (
                          <div className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                              <div>
                                <h3 className="text-lg font-medium mb-2">Customer Information</h3>
                                <div className="space-y-1">
                                  <p>
                                    <span className="font-medium">Name:</span> {selectedOrder.shippingDetails?.fullName}
                                  </p>
                                  <p>
                                    <span className="font-medium">Email:</span> {selectedOrder.shippingDetails?.email}
                                  </p>
                                  <p>
                                    <span className="font-medium">Phone:</span> {selectedOrder.shippingDetails?.phone}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <h3 className="text-lg font-medium mb-2">Shipping Address</h3>
                                <div className="space-y-1">
                                  <p>{selectedOrder.shippingDetails?.address}</p>
                                  <p>
                                    {selectedOrder.shippingDetails?.city}, {selectedOrder.shippingDetails?.state}{" "}
                                    {selectedOrder.shippingDetails?.zipCode}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div>
                              <h3 className="text-lg font-medium mb-2">Order Items</h3>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="text-right">Quantity</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {selectedOrder.items?.map((item, index) => (
                                    <TableRow key={index}>
                                      <TableCell>{item.name}</TableCell>
                                      <TableCell className="text-right">PKR {item.price?.toFixed(2)}</TableCell>
                                      <TableCell className="text-right">{item.quantity}</TableCell>
                                      <TableCell className="text-right">
                                        PKR {(item.price * item.quantity).toFixed(2)}
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                  <TableRow>
                                    <TableCell colSpan={3} className="text-right font-medium">
                                      Total
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                      PKR {selectedOrder.totalAmount?.toFixed(2)}
                                    </TableCell>
                                  </TableRow>
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
