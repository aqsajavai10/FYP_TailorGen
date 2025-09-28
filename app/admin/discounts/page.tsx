"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/components/ui/use-toast"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Edit, Plus, Trash2 } from "lucide-react"
import { supabase, adminSupabase } from "@/lib/supabase"

interface Discount {
  id: string
  code: string
  type: "percentage" | "fixed"
  value: number
  minPurchase: number
  active: boolean
  expiresAt: any
}

const formSchema = z.object({
  code: z.string().min(3, {
    message: "Discount code must be at least 3 characters.",
  }),
  type: z.enum(["percentage", "fixed"]),
  value: z.coerce.number().positive({
    message: "Value must be a positive number.",
  }),
  minPurchase: z.coerce.number().nonnegative({
    message: "Minimum purchase must be a non-negative number.",
  }),
  active: z.boolean().default(true),
  expiresAt: z.string().optional(),
})

export default function AdminDiscountsPage() {
  const [discounts, setDiscounts] = useState<Discount[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingDiscount, setEditingDiscount] = useState<Discount | null>(null)
  const [discountToDelete, setDiscountToDelete] = useState<string | null>(null)
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: "",
      type: "percentage",
      value: 0,
      minPurchase: 0,
      active: true,
      expiresAt: "",
    },
  })

  const fetchDiscounts = async () => {
    try {
      setLoading(true)

      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Use placeholder data if Supabase is not configured
        const placeholders = [
          {
            id: "1",
            code: "WELCOME10",
            type: "percentage" as const,
            value: 10,
            minPurchase: 100,
            active: true,
            expiresAt: new Date(),
            createdAt: new Date(),
          },
          {
            id: "2",
            code: "FLAT50",
            type: "fixed" as const,
            value: 50,
            minPurchase: 200,
            active: false,
            expiresAt: new Date(),
            createdAt: new Date(),
          },
        ]
        setDiscounts(placeholders)
        setLoading(false)
        return
      }

      const { data, error } = await supabase.from("discounts").select("*").order("created_at", { ascending: false })

      if (error) throw error

      // Map DB fields to UI fields
      const mapped = ((data as any[]) ?? []).map((d) => ({
        ...d,
        minPurchase: d.min_purchase ?? 0,
        expiresAt: d.expires_at,
      }))
      setDiscounts(mapped)
    } catch (error) {
      console.error("Error fetching discounts:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch discounts",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDiscounts()
  }, [])

  const handleAddEditDiscount = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true)

      // Map form fields to DB columns
      const discountData = {
        code: values.code,
        type: values.type,
        value: values.value,
        min_purchase: values.minPurchase, // map to DB field
        active: values.active,
        expires_at: values.expiresAt ? new Date(values.expiresAt).toISOString() : null, // map to DB field
        updated_at: new Date().toISOString(),
      }

      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Just update the local state for demo purposes
        if (editingDiscount) {
          setDiscounts(discounts.map((d) => (d.id === editingDiscount.id ? { ...d, ...values } : d)))
          toast({
            title: "Discount updated",
            description: "The discount has been updated successfully",
          })
        } else {
          const newDiscount = {
            id: `discount-${Date.now()}`,
            ...values,
            expiresAt: values.expiresAt ? new Date(values.expiresAt) : null,
            createdAt: new Date(),
          }
          setDiscounts([newDiscount, ...discounts])
          toast({
            title: "Discount created",
            description: "The discount has been created successfully",
          })
        }

        // Reset form and state
        form.reset()
        setEditingDiscount(null)
        setIsDialogOpen(false)
        setLoading(false)
        return
      }

      if (editingDiscount) {
        // Update existing discount
        const { error } = await adminSupabase.from("discounts").update(discountData).eq("id", editingDiscount.id)

        if (error) throw error

        toast({
          title: "Discount updated",
          description: "The discount has been updated successfully",
        })
      } else {
        // Create new discount
        const insertData = { ...discountData, created_at: new Date().toISOString() }

        const { error } = await adminSupabase.from("discounts").insert(insertData)

        if (error) throw error

        toast({
          title: "Discount created",
          description: "The discount has been created successfully",
        })
      }

      // Reset form and state
      form.reset()
      setEditingDiscount(null)
      setIsDialogOpen(false)

      // Refresh discounts
      fetchDiscounts()
    } catch (error) {
      console.error("Error saving discount:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save discount",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditClick = async (discountId: string) => {
    try {
      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Just use the local state for demo purposes
        const discount = discounts.find((d) => d.id === discountId)
        if (discount) {
          setEditingDiscount(discount)

          form.reset({
            code: discount.code,
            type: discount.type,
            value: discount.value,
            minPurchase: discount.minPurchase,
            active: discount.active,
            expiresAt: discount.expiresAt ? new Date(discount.expiresAt).toISOString().split("T")[0] : "",
          })

          setIsDialogOpen(true)
        }
        return
      }

      const { data, error } = await supabase.from("discounts").select("*").eq("id", discountId).single()

      if (error) throw error

      if (data) {
        setEditingDiscount(data)

        form.reset({
          code: data.code,
          type: data.type,
          value: data.value,
          minPurchase: data.minPurchase,
          active: data.active,
          expiresAt: data.expiresAt ? new Date(data.expiresAt).toISOString().split("T")[0] : "",
        })

        setIsDialogOpen(true)
      }
    } catch (error) {
      console.error("Error fetching discount:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch discount details",
      })
    }
  }

  const handleDeleteDiscount = async () => {
    if (!discountToDelete) return

    try {
      // Check if Supabase is configured
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        // Just update the local state for demo purposes
        setDiscounts(discounts.filter((discount) => discount.id !== discountToDelete))

        toast({
          title: "Discount deleted",
          description: "The discount has been deleted successfully",
        })
        setDiscountToDelete(null)
        return
      }

      const { error } = await adminSupabase.from("discounts").delete().eq("id", discountToDelete)

      if (error) throw error

      setDiscounts(discounts.filter((discount) => discount.id !== discountToDelete))

      toast({
        title: "Discount deleted",
        description: "The discount has been deleted successfully",
      })
    } catch (error) {
      console.error("Error deleting discount:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete discount",
      })
    } finally {
      setDiscountToDelete(null)
    }
  }

  const handleAddNewClick = () => {
    form.reset({
      code: "",
      type: "percentage",
      value: 0,
      minPurchase: 0,
      active: true,
      expiresAt: "",
    })
    setEditingDiscount(null)
    setIsDialogOpen(true)
  }

  const filteredDiscounts = discounts.filter((discount) =>
    discount.code.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "No expiration"

    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
      return date.toLocaleDateString()
    } catch (e) {
      return "Invalid date"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Discounts</h1>
        <Button onClick={handleAddNewClick}>
          <Plus className="mr-2 h-4 w-4" /> Add Discount
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Search discounts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Min Purchase</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Loading discounts...
                </TableCell>
              </TableRow>
            ) : filteredDiscounts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  No discounts found
                </TableCell>
              </TableRow>
            ) : (
              filteredDiscounts.map((discount) => (
                <TableRow key={discount.id}>
                  <TableCell className="font-medium">{discount.code}</TableCell>
                  <TableCell className="capitalize">{discount.type}</TableCell>
                  <TableCell>
                    {discount.type === "percentage" ? `${discount.value}%` : `PKR ${discount.value.toFixed(2)}`}
                  </TableCell>
                  <TableCell>PKR {discount.minPurchase.toFixed(2)}</TableCell>
                  <TableCell>{formatDate(discount.expiresAt)}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        discount.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {discount.active ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(discount.id)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setDiscountToDelete(discount.id)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Confirm Deletion</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this discount? This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setDiscountToDelete(null)}>
                              Cancel
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteDiscount}>
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDiscount ? "Edit Discount" : "Add New Discount"}</DialogTitle>
            <DialogDescription>
              {editingDiscount ? "Update the discount details below." : "Fill in the details to create a new discount."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAddEditDiscount)} className="space-y-6">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount Code</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter discount code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select discount type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Value</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="minPurchase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Minimum Purchase</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiration Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Active</FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : editingDiscount ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
