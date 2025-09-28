"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"
import { createCategory, updateCategory } from "@/lib/services/db"
import { uploadImage } from "@/lib/image-service"
import { Progress } from "@/components/ui/progress"
import { Label } from "@/components/ui/label"
import type { Category } from "@/types"

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Category name must be at least 2 characters.",
  }),
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  // Image will be handled separately
})

export default function CategoryForm({
  onSuccess,
  category,
  isEditing = false,
}: {
  onSuccess?: () => void
  category?: Category | null
  isEditing?: boolean
}) {
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()
  const [isDragging, setIsDragging] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: category?.name || "",
      description: category?.description || "",
    },
  })

  useEffect(() => {
    if (category?.image) {
      setImagePreview(category.image)
    }
  }, [category])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]

      // Check if file is an image
      if (!file.type.match("image.*")) {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please upload only image files (JPEG, PNG, GIF, etc.)",
        })
        return
      }

      // Check file size (limit to 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Image size should be less than 2MB",
        })
        return
      }

      setImageFile(file)
      setUploadProgress(0)
      setUploadError(null)

      // Create a preview
      const reader = new FileReader()
      reader.onload = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) {
      setIsDragging(true)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]

      // Check if it's an image
      if (!file.type.match("image.*")) {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please upload only image files (JPEG, PNG, GIF, etc.)",
        })
        return
      }

      // Check file size (limit to 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Image size should be less than 2MB",
        })
        return
      }

      setImageFile(file)
      setUploadProgress(0)
      setUploadError(null)

      // Create a preview
      const reader = new FileReader()
      reader.onload = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsSubmitting(true)
      setUploadError(null)
      console.log(isEditing ? "Starting category update..." : "Starting category creation...")

      // Variable to store the image URL
      let imageUrl = category?.image || ""

      // Only upload a new image if one is provided
      if (imageFile) {
        console.log("Starting image upload...")
        try {
          imageUrl =
            (await uploadImage(imageFile, "categories", (progress) => {
              setUploadProgress(progress)
            })) || ""

          console.log("Image uploaded successfully:", imageUrl)
        } catch (error: any) {
          console.error("Error uploading image:", error)
          setUploadError(error.message || "Failed to upload image")
          toast({
            variant: "destructive",
            title: "Upload failed",
            description: error.message || "Failed to upload image. Please try again.",
          })
          setIsSubmitting(false)
          return
        }

        if (!imageUrl) {
          toast({
            variant: "destructive",
            title: "Upload failed",
            description: "Failed to get image URL. Please try again.",
          })
          setIsSubmitting(false)
          return
        }
      } else if (!isEditing) {
        // If creating a new category, an image is required
        toast({
          variant: "destructive",
          title: "Image required",
          description: "Please add a category image",
        })
        setIsSubmitting(false)
        return
      }

      // Create or update category in database
      console.log(isEditing ? "Updating category in database..." : "Creating category in database...")
      try {
        if (isEditing && category?.id) {
          await updateCategory({
            id: category.id,
            name: values.name,
            description: values.description,
            image: imageUrl,
          })
          console.log("Category updated successfully")
          toast({
            title: "Category updated",
            description: "The category has been updated successfully",
          })
        } else {
          await createCategory({
            name: values.name,
            description: values.description,
            image: imageUrl,
          })
          console.log("Category created successfully")
          toast({
            title: "Category created",
            description: "The category has been created successfully",
          })
        }

        // Reset form
        form.reset()
        setImageFile(null)
        setImagePreview(null)
        setUploadProgress(0)
        setUploadError(null)

        // Call success callback if provided
        if (onSuccess) {
          onSuccess()
        }
      } catch (error: any) {
        console.error(isEditing ? "Error updating category:" : "Error creating category:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || `Failed to ${isEditing ? "update" : "create"} category. Please try again.`,
        })
      }
    } catch (error: any) {
      console.error("Unexpected error in form submission:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "An unexpected error occurred. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter category name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter category description" className="min-h-[100px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <Label htmlFor="category-image">Category Image</Label>
          <div
            className={`border-2 border-dashed rounded-md p-6 transition-colors ${
              isDragging ? "border-primary bg-primary/10" : "border-muted-foreground/25"
            }`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center space-y-2 text-center">
              <div className="flex items-center justify-center">
                <svg
                  className="h-8 w-8 text-muted-foreground"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path>
                  <path d="M12 12v9"></path>
                  <path d="m16 16-4-4-4 4"></path>
                </svg>
              </div>
              <div className="text-sm text-muted-foreground">
                <label
                  htmlFor="category-image"
                  className="cursor-pointer font-medium text-primary hover:text-primary/80"
                >
                  Click to upload
                </label>
                <span> or drag and drop</span>
              </div>
              <p className="text-xs text-muted-foreground">PNG, JPG or GIF (max. 2MB)</p>
              <Input id="category-image" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </div>
          </div>

          {uploadProgress > 0 && (
            <div className="mt-2">
              <Progress value={uploadProgress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {uploadProgress < 100 ? `Uploading: ${uploadProgress.toFixed(0)}%` : "Upload complete"}
              </p>
            </div>
          )}

          {uploadError && <p className="text-xs text-destructive mt-1">Error: {uploadError}</p>}

          {imagePreview && (
            <div className="mt-2 relative h-40 w-40 overflow-hidden rounded border">
              <img
                src={imagePreview || "/placeholder.svg"}
                alt="Category preview"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isEditing
                ? "Updating..."
                : "Saving..."
              : isEditing
                ? "Update Category"
                : "Create Category"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/categories")}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  )
}
