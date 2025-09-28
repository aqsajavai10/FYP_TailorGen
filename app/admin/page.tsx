"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { Users, ShoppingBag, Package, DollarSign } from "lucide-react"
import { useRouter } from "next/navigation"

interface DashboardStats {
  totalOrders: number
  totalProducts: number
  totalUsers: number
  totalRevenue: number
  recentOrders: any[]
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    totalRevenue: 0,
    recentOrders: [],
  })
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)

        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          // Set all values to 0 for demo
          setStats({
            totalOrders: 0,
            totalProducts: 0,
            totalUsers: 0,
            totalRevenue: 0,
            recentOrders: [],
          })
          setLoading(false)
          return
        }

        // Check if Supabase is accessible
        try {
          // Simple ping to check if Supabase is accessible
          const { error: pingError } = await supabase.from("products").select("id").limit(1)

          if (pingError) {
            console.warn("Supabase connection issue:", pingError.message)
            setStats({
              totalOrders: 0,
              totalProducts: 0,
              totalUsers: 0,
              totalRevenue: 0,
              recentOrders: [],
            })
            setLoading(false)
            return
          }
        } catch (connectionError) {
          console.error("Supabase connection error:", connectionError)
          setStats({
            totalOrders: 0,
            totalProducts: 0,
            totalUsers: 0,
            totalRevenue: 0,
            recentOrders: [],
          })
          setLoading(false)
          return
        }

        // Fetch orders count
        const { count: ordersCount, error: ordersError } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })

        if (ordersError) {
          console.error("Error fetching orders count:", ordersError)
        }

        // Fetch products count
        const { count: productsCount, error: productsError } = await supabase
          .from("products")
          .select("*", { count: "exact", head: true })

        if (productsError) {
          console.error("Error fetching products count:", productsError)
        }

        // Fetch users count from profiles table
        const { count: usersCount, error: usersError } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })

        if (usersError) {
          console.error("Error fetching users count:", usersError)
        }

        // Fetch total revenue
        const { data: orders, error: ordersDataError } = await supabase.from("orders").select("total_amount")

        if (ordersDataError) {
          console.error("Error fetching orders data:", ordersDataError)
        }

        const totalRevenue = orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) || 0

        // Fetch recent orders
        const { data: recentOrders, error: recentOrdersError } = await supabase
          .from("orders")
          .select(`
            id,
            created_at,
            status,
            total_amount,
            shipping_details
          `)
          .order("created_at", { ascending: false })
          .limit(5)

        if (recentOrdersError) {
          console.error("Error fetching recent orders:", recentOrdersError)
        }

        setStats({
          totalOrders: ordersCount || 0,
          totalProducts: productsCount || 0,
          totalUsers: usersCount || 0,
          totalRevenue: totalRevenue,
          recentOrders: recentOrders || [],
        })
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        // Set all values to 0 on error
        setStats({
          totalOrders: 0,
          totalProducts: 0,
          totalUsers: 0,
          totalRevenue: 0,
          recentOrders: [],
        })
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="container mx-auto flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md p-6">
          <h1 className="text-2xl font-bold mb-6">Loading...</h1>
        </Card>
      </div>
    )
  }

  // Sample data for the chart
  const chartData = [
    { name: "Jan", revenue: 0 },
    { name: "Feb", revenue: 0 },
    { name: "Mar", revenue: 0 },
    { name: "Apr", revenue: 0 },
    { name: "May", revenue: 0 },
    { name: "Jun", revenue: 0 },
    { name: "Jul", revenue: 0 },
  ]

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="p-4">
                <Skeleton className="h-8 w-24 mb-2" />
                <Skeleton className="h-10 w-16" />
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card className="rounded-lg border p-4 shadow-sm flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/30">
                <ShoppingBag className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Total Orders</h2>
                <p className="text-3xl font-bold mt-1">{stats.totalOrders}</p>
              </div>
            </Card>

            <Card className="rounded-lg border p-4 shadow-sm flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/30">
                <Package className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Total Products</h2>
                <p className="text-3xl font-bold mt-1">{stats.totalProducts}</p>
              </div>
            </Card>

            <Card className="rounded-lg border p-4 shadow-sm flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/30">
                <Users className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Total Users</h2>
                <p className="text-3xl font-bold mt-1">{stats.totalUsers}</p>
              </div>
            </Card>

            <Card className="rounded-lg border p-4 shadow-sm flex items-start gap-4">
              <div className="rounded-full bg-amber-100 p-2 dark:bg-amber-900/30">
                <DollarSign className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-muted-foreground">Total Revenue</h2>
                <p className="text-3xl font-bold mt-1">PKR {stats.totalRevenue.toFixed(2)}</p>
              </div>
            </Card>
          </>
        )}
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <Card className="rounded-lg border p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Revenue Overview</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value) => [`PKR ${value}`, "Revenue"]}
                  contentStyle={{
                    backgroundColor: "var(--background)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-lg border p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[200px]" />
                    <Skeleton className="h-4 w-[160px]" />
                  </div>
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          ) : stats.recentOrders.length > 0 ? (
            <div className="space-y-4 overflow-x-auto">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3"
                >
                  <div>
                    <p className="font-medium">{order.shipping_details?.fullName || "Customer"}</p>
                    <p className="text-sm text-muted-foreground">
                      Order #{order.id.substring(0, 8)} • {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-left sm:text-right mt-2 sm:mt-0">
                    <p className="font-medium">${order.total_amount.toFixed(2)}</p>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${
                        order.status === "completed"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                          : order.status === "processing"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No recent orders to display</div>
          )}
        </Card>
      </div>
    </div>
  )
}
