"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Edit, Plus, Trash2 } from "lucide-react"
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
import { useToast } from "@/components/ui/use-toast"
import { getCategories } from "@/lib/db"
import { adminSupabase } from "@/lib/supabase"
import CategoryForm from "@/components/admin/category-form"

interface Category {
  id: string
  name: string
  description: string
  image: string
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const { toast } = useToast()
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const fetchCategories = async () => {
    try {
      setLoading(true)
      console.log("Fetching categories...")

      const categoriesData = await getCategories()

      console.log(`Found ${categoriesData.length} categories`)
      setCategories(categoriesData)
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch categories",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return

    try {
      setIsDeleting(true)

      // First, check if there are any products using this category
      const { data: products, error: productsError } = await adminSupabase
        .from("products")
        .select("id")
        .eq("category_id", categoryToDelete)

      if (productsError) throw productsError

      if (products && products.length > 0) {
        // Option 1: Set category_id to null for all products in this category
        const { error: updateError } = await adminSupabase
          .from("products")
          .update({ category_id: null })
          .eq("category_id", categoryToDelete)

        if (updateError) throw updateError

        console.log(`Updated ${products.length} products to have null category_id`)
      }

      // Now delete the category
      const { error } = await adminSupabase.from("categories").delete().eq("id", categoryToDelete)

      if (error) throw error

      setCategories(categories.filter((category) => category.id !== categoryToDelete))
      toast({
        title: "Category deleted",
        description: "The category has been deleted successfully",
      })
    } catch (error: any) {
      console.error("Error deleting category:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete category",
      })
    } finally {
      setCategoryToDelete(null)
      setIsDeleting(false)
    }
  }

  const handleAddNewClick = () => {
    setIsDialogOpen(true)
  }

  const handleCategoryAdded = () => {
    setIsDialogOpen(false)
    fetchCategories()
  }

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Button onClick={handleAddNewClick}>
          <Plus className="mr-2 h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Search categories..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  Loading categories...
                </TableCell>
              </TableRow>
            ) : filteredCategories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  No categories found
                </TableCell>
              </TableRow>
            ) : (
              filteredCategories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell>
                    <div className="relative h-10 w-10 overflow-hidden rounded">
                      <Image
                        src={category.image || "/placeholder.svg?height=40&width=40"}
                        alt={category.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    <p className="truncate max-w-xs">{category.description}</p>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setCategoryToEdit(category)
                          setIsEditDialogOpen(true)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setCategoryToDelete(category.id)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Confirm Deletion</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this category? This action cannot be undone.
                              {/* Fix the nested paragraph issue */}
                            </DialogDescription>
                            <div className="mt-2 text-yellow-600 dark:text-yellow-400">
                              Note: Any products assigned to this category will have their category set to null.
                            </div>
                          </DialogHeader>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setCategoryToDelete(null)} disabled={isDeleting}>
                              Cancel
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteCategory} disabled={isDeleting}>
                              {isDeleting ? "Deleting..." : "Delete"}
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>Fill in the details to create a new category.</DialogDescription>
          </DialogHeader>
          <CategoryForm onSuccess={handleCategoryAdded} />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update the category details.</DialogDescription>
          </DialogHeader>
          <CategoryForm
            onSuccess={() => {
              setIsEditDialogOpen(false)
              fetchCategories()
            }}
            category={categoryToEdit}
            isEditing={true}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
