"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Plus, Pencil, Trash2, Calendar, Tag, Percent, DollarSign, ShoppingCart, Clock, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabase"
import { format } from "date-fns"

interface Coupon {
  id: string
  code: string
  discount_type: "percentage" | "fixed"
  discount_value: number
  min_purchase: number
  max_discount: number | null
  start_date: string
  end_date: string | null
  is_active: boolean
  usage_limit: number | null
  usage_count: number
  created_at: string
  updated_at: string
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)

  const [formData, setFormData] = useState({
    code: "",
    discount_type: "percentage",
    discount_value: 0,
    min_purchase: 0,
    max_discount: "",
    end_date: "",
    is_active: true,
    usage_limit: "",
  })

  const router = useRouter()

  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false })

      if (error) {
        throw error
      }

      setCoupons(data || [])
    } catch (error) {
      console.error("Error fetching coupons:", error)
      toast({
        title: "Error",
        description: "Failed to load coupons",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData({
      ...formData,
      [name]: checked,
    })
  }

  const resetForm = () => {
    setFormData({
      code: "",
      discount_type: "percentage",
      discount_value: 0,
      min_purchase: 0,
      max_discount: "",
      end_date: "",
      is_active: true,
      usage_limit: "",
    })
    setEditingCoupon(null)
  }

  const handleOpenDialog = (coupon?: Coupon) => {
    if (coupon) {
      setEditingCoupon(coupon)
      setFormData({
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        min_purchase: coupon.min_purchase,
        max_discount: coupon.max_discount?.toString() || "",
        end_date: coupon.end_date ? new Date(coupon.end_date).toISOString().split("T")[0] : "",
        is_active: coupon.is_active,
        usage_limit: coupon.usage_limit?.toString() || "",
      })
    } else {
      resetForm()
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!formData.code) {
        toast({
          title: "Validation Error",
          description: "Coupon code is required",
          variant: "destructive",
        })
        return
      }

      if (formData.discount_value <= 0) {
        toast({
          title: "Validation Error",
          description: "Discount value must be greater than 0",
          variant: "destructive",
        })
        return
      }

      // Prepare data for Supabase
      const couponData = {
        code: formData.code.toUpperCase(),
        discount_type: formData.discount_type,
        discount_value: Number.parseFloat(formData.discount_value.toString()),
        min_purchase: Number.parseFloat(formData.min_purchase.toString()),
        max_discount: formData.max_discount ? Number.parseFloat(formData.max_discount) : null,
        end_date: formData.end_date || null,
        is_active: formData.is_active,
        usage_limit: formData.usage_limit ? Number.parseInt(formData.usage_limit) : null,
        updated_at: new Date().toISOString(),
      }

      if (editingCoupon) {
        // Update existing coupon
        const { error } = await supabase.from("coupons").update(couponData).eq("id", editingCoupon.id)

        if (error) throw error

        toast({
          title: "Success",
          description: "Coupon updated successfully",
        })
      } else {
        // Create new coupon
        const { error } = await supabase.from("coupons").insert({
          ...couponData,
          created_at: new Date().toISOString(),
        })

        if (error) throw error

        toast({
          title: "Success",
          description: "Coupon created successfully",
        })
      }

      // Refresh coupons list
      fetchCoupons()
      handleCloseDialog()
    } catch (error: any) {
      console.error("Error saving coupon:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to save coupon",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("coupons")
        .update({
          is_active: !currentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)

      if (error) throw error

      // Update local state
      setCoupons(coupons.map((coupon) => (coupon.id === id ? { ...coupon, is_active: !currentStatus } : coupon)))

      toast({
        title: "Success",
        description: `Coupon ${!currentStatus ? "activated" : "deactivated"} successfully`,
      })
    } catch (error) {
      console.error("Error toggling coupon status:", error)
      toast({
        title: "Error",
        description: "Failed to update coupon status",
        variant: "destructive",
      })
    }
  }

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return

    try {
      const { error } = await supabase.from("coupons").delete().eq("id", id)

      if (error) throw error

      // Update local state
      setCoupons(coupons.filter((coupon) => coupon.id !== id))

      toast({
        title: "Success",
        description: "Coupon deleted successfully",
      })
    } catch (error) {
      console.error("Error deleting coupon:", error)
      toast({
        title: "Error",
        description: "Failed to delete coupon",
        variant: "destructive",
      })
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "No expiry"
    return format(new Date(dateString), "MMM dd, yyyy")
  }

  const isExpired = (dateString: string | null) => {
    if (!dateString) return false
    return new Date(dateString) < new Date()
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Discount Coupons</h1>
          <p className="text-muted-foreground">Manage your store discount coupons</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-gradient text-white">
          <Plus className="mr-2 h-4 w-4" /> Add New Coupon
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>All Coupons</CardTitle>
          <CardDescription>
            You have {coupons.length} coupon{coupons.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : coupons.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Tag className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No coupons found</p>
              <Button variant="outline" className="mt-4" onClick={() => handleOpenDialog()}>
                Create your first coupon
              </Button>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Min. Purchase</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-medium">{coupon.code}</TableCell>
                      <TableCell>
                        {coupon.discount_type === "percentage" ? (
                          <span className="flex items-center">
                            {coupon.discount_value}%
                            {coupon.max_discount && (
                              <span className="text-xs text-muted-foreground ml-1">
                                (max: PKR {coupon.max_discount})
                              </span>
                            )}
                          </span>
                        ) : (
                          <span>PKR {coupon.discount_value.toFixed(2)}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {coupon.min_purchase > 0 ? `PKR ${coupon.min_purchase.toFixed(2)}` : "None"}
                      </TableCell>
                      <TableCell>
                        <span className={isExpired(coupon.end_date) ? "text-red-500" : ""}>
                          {formatDate(coupon.end_date)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Switch
                            checked={coupon.is_active}
                            onCheckedChange={() => handleToggleActive(coupon.id, coupon.is_active)}
                            className="mr-2"
                          />
                          <span className={`text-xs ${coupon.is_active ? "text-green-600" : "text-red-600"}`}>
                            {coupon.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(coupon)}
                          className="h-8 w-8"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteCoupon(coupon.id)}
                          className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingCoupon ? "Edit Coupon" : "Create New Coupon"}</DialogTitle>
            <DialogDescription>
              {editingCoupon
                ? "Update the details of your coupon code"
                : "Add a new discount coupon for your customers"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="code" className="text-right">
                  Code
                </Label>
                <div className="col-span-3">
                  <Input
                    id="code"
                    name="code"
                    placeholder="SUMMER20"
                    value={formData.code}
                    onChange={handleInputChange}
                    className="uppercase"
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Customers will enter this code at checkout</p>
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="discount_type" className="text-right">
                  Type
                </Label>
                <div className="col-span-3">
                  <Select
                    value={formData.discount_type}
                    onValueChange={(value) => handleSelectChange("discount_type", value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select discount type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount (PKR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="discount_value" className="text-right">
                  Value
                </Label>
                <div className="col-span-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      {formData.discount_type === "percentage" ? (
                        <Percent className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <Input
                      id="discount_value"
                      name="discount_value"
                      type="number"
                      min="0"
                      step={formData.discount_type === "percentage" ? "1" : "0.01"}
                      value={formData.discount_value}
                      onChange={handleInputChange}
                      className="pl-10"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              {formData.discount_type === "percentage" && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="max_discount" className="text-right">
                    Max Discount
                  </Label>
                  <div className="col-span-3">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <Input
                        id="max_discount"
                        name="max_discount"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="No limit"
                        value={formData.max_discount}
                        onChange={handleInputChange}
                        className="pl-10"
                        disabled={isSubmitting}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Maximum discount amount in PKR (leave empty for no limit)
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="min_purchase" className="text-right">
                  Min Purchase
                </Label>
                <div className="col-span-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      id="min_purchase"
                      name="min_purchase"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.min_purchase}
                      onChange={handleInputChange}
                      className="pl-10"
                      disabled={isSubmitting}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Minimum order amount required (0 for no minimum)</p>
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="end_date" className="text-right">
                  Expiry Date
                </Label>
                <div className="col-span-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      id="end_date"
                      name="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={handleInputChange}
                      className="pl-10"
                      disabled={isSubmitting}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Leave empty for no expiration date</p>
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="usage_limit" className="text-right">
                  Usage Limit
                </Label>
                <div className="col-span-3">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      id="usage_limit"
                      name="usage_limit"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Unlimited"
                      value={formData.usage_limit}
                      onChange={handleInputChange}
                      className="pl-10"
                      disabled={isSubmitting}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Maximum number of times this coupon can be used (leave empty for unlimited)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="is_active" className="text-right">
                  Active
                </Label>
                <div className="col-span-3 flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => handleSwitchChange("is_active", checked)}
                    disabled={isSubmitting}
                  />
                  <Label htmlFor="is_active" className="text-sm cursor-pointer">
                    {formData.is_active ? "Coupon is active" : "Coupon is inactive"}
                  </Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editingCoupon ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingCoupon ? "Update Coupon" : "Create Coupon"}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
