"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/components/ui/use-toast"
import { X, Upload, AlertCircle } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { uploadImage } from "@/lib/image-service"
import { createProduct, updateProduct, getCategories, getProduct } from "@/lib/services/db"

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Product name must be at least 2 characters.",
  }),
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  price: z.coerce.number().positive({
    message: "Price must be a positive number.",
  }),
  discount_price: z.coerce
    .number()
    .nonnegative({
      message: "Discount price must be a non-negative number.",
    })
    .optional(),
  stock: z.coerce.number().int().nonnegative({
    message: "Stock must be a non-negative integer.",
  }),
  categoryId: z.string().min(1, {
    message: "Please select a category.",
  }),
  featured: z.boolean().default(false),
  // We'll handle images separately
})

interface ProductFormProps {
  productId?: string
}

// Allowed image types
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"]
const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB

export default function ProductForm({ productId }: ProductFormProps) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null, null])
  const [imagePreviews, setImagePreviews] = useState<(string | null)[]>([null, null, null, null])
  const [uploadProgress, setUploadProgress] = useState<number[]>([0, 0, 0, 0])
  const [dragOver, setDragOver] = useState<number[]>([-1, -1, -1, -1])
  const [fileErrors, setFileErrors] = useState<(string | null)[]>([null, null, null, null])
  const { toast } = useToast()
  const router = useRouter()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      discount_price: undefined,
      stock: 0,
      categoryId: "",
      featured: false,
    },
  })

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        console.log("Fetching categories from Supabase...")
        const categoriesData = await getCategories()

        if (categoriesData && categoriesData.length > 0) {
          // Map the data to the format we need
          const formattedCategories = categoriesData.map((category) => ({
            id: category.id,
            name: category.name,
          }))

          console.log(`Found ${formattedCategories.length} categories:`, formattedCategories)
          setCategories(formattedCategories)
        } else {
          console.log("No categories found or empty array returned")
          setCategories([])
        }
      } catch (error) {
        console.error("Error fetching categories:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load categories. Please try again.",
        })
      }
    }

    fetchCategories()
  }, [toast])

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId || productId === "new") return

      try {
        setLoading(true)
        const productData = await getProduct(productId)

        if (productData) {
          form.reset({
            name: productData.name,
            description: productData.description || "",
            price: productData.price,
            discount_price: productData.discount_price,
            stock: productData.stock || 0,
            categoryId: productData.category_id || "",
            featured: productData.featured || false,
          })

          // Handle multiple images
          if (productData.images && Array.isArray(productData.images) && productData.images.length > 0) {
            const newImagePreviews = [...imagePreviews]
            const newUploadProgress = [...uploadProgress]

            // Fill in the existing images
            for (let i = 0; i < Math.min(productData.images.length, 4); i++) {
              newImagePreviews[i] = productData.images[i]
              newUploadProgress[i] = 100
            }

            setImagePreviews(newImagePreviews)
            setUploadProgress(newUploadProgress)
          } else if (productData.image) {
            // Handle legacy single image
            const newImagePreviews = [...imagePreviews]
            const newUploadProgress = [...uploadProgress]

            newImagePreviews[0] = productData.image
            newUploadProgress[0] = 100

            setImagePreviews(newImagePreviews)
            setUploadProgress(newUploadProgress)
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch product details",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [productId, form, toast])

  // Validate file
  const validateFile = (file: File, index: number): boolean => {
    // Check if file is an image
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFileErrors((prev) => {
        const newErrors = [...prev]
        newErrors[index] = "Invalid file type. Please upload only image files (JPEG, PNG, GIF, WebP, SVG)."
        return newErrors
      })
      return false
    }

    // Check file size (limit to 2MB)
    if (file.size > MAX_FILE_SIZE) {
      setFileErrors((prev) => {
        const newErrors = [...prev]
        newErrors[index] = "File too large. Image size should be less than 2MB."
        return newErrors
      })
      return false
    }

    // Clear any previous errors
    setFileErrors((prev) => {
      const newErrors = [...prev]
      newErrors[index] = null
      return newErrors
    })

    return true
  }

  // Update the handleImageChange function
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]

      if (!validateFile(file, index)) {
        return
      }

      // Update the file at the specific index
      const newImageFiles = [...imageFiles]
      newImageFiles[index] = file
      setImageFiles(newImageFiles)

      // Reset progress for this image
      const newUploadProgress = [...uploadProgress]
      newUploadProgress[index] = 0
      setUploadProgress(newUploadProgress)

      // Create a preview
      const reader = new FileReader()
      reader.onload = () => {
        const newImagePreviews = [...imagePreviews]
        newImagePreviews[index] = reader.result as string
        setImagePreviews(newImagePreviews)
      }
      reader.readAsDataURL(file)
    }
  }

  // Update the handleDrop function
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault()
      e.stopPropagation()

      const newDragOver = [...dragOver]
      newDragOver[index] = -1
      setDragOver(newDragOver)

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const file = e.dataTransfer.files[0]

        if (!validateFile(file, index)) {
          return
        }

        // Update the file at the specific index
        const newImageFiles = [...imageFiles]
        newImageFiles[index] = file
        setImageFiles(newImageFiles)

        // Reset progress for this image
        const newUploadProgress = [...uploadProgress]
        newUploadProgress[index] = 0
        setUploadProgress(newUploadProgress)

        // Create a preview
        const reader = new FileReader()
        reader.onload = () => {
          const newImagePreviews = [...imagePreviews]
          newImagePreviews[index] = reader.result as string
          setImagePreviews(newImagePreviews)
        }
        reader.readAsDataURL(file)
      }
    },
    [dragOver, imageFiles, imagePreviews, uploadProgress],
  )

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault()
      e.stopPropagation()

      const newDragOver = [...dragOver]
      newDragOver[index] = 1
      setDragOver(newDragOver)
    },
    [dragOver],
  )

  const handleDragLeave = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault()
      e.stopPropagation()

      const newDragOver = [...dragOver]
      newDragOver[index] = -1
      setDragOver(newDragOver)
    },
    [dragOver],
  )

  const clearImage = (index: number) => {
    const newImageFiles = [...imageFiles]
    const newImagePreviews = [...imagePreviews]
    const newUploadProgress = [...uploadProgress]
    const newFileErrors = [...fileErrors]

    newImageFiles[index] = null
    newImagePreviews[index] = null
    newUploadProgress[index] = 0
    newFileErrors[index] = null

    setImageFiles(newImageFiles)
    setImagePreviews(newImagePreviews)
    setUploadProgress(newUploadProgress)
    setFileErrors(newFileErrors)
  }

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = []
    const uploadPromises: Promise<string | null>[] = []

    // Create an array of upload promises
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i]
      const preview = imagePreviews[i]

      if (file) {
        // Create a new upload promise for this file
        const uploadPromise = uploadImage(file, "products", (progress) => {
          // Update progress for this specific image
          const newProgress = [...uploadProgress]
          newProgress[i] = progress
          setUploadProgress(newProgress)
        })
          .then((url) => {
            if (url) {
              return url as string
            }
            return null
          })
          .catch((error) => {
            console.error(`Error uploading image ${i}:`, error)
            toast({
              variant: "destructive",
              title: "Upload failed",
              description: `Failed to upload image ${i + 1}. Please try again.`,
            })
            return null
          })

        uploadPromises.push(uploadPromise)
      } else if (preview && preview.startsWith("http")) {
        // Keep existing image URL
        uploadPromises.push(Promise.resolve(preview))
      } else {
        // No file and no preview
        uploadPromises.push(Promise.resolve(null))
      }
    }

    // Wait for all uploads to complete
    const results = await Promise.all(uploadPromises)

    // Filter out null results and add to uploadedUrls
    results.forEach((url) => {
      if (url) {
        uploadedUrls.push(url)
      }
    })

    return uploadedUrls
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setLoading(true)

      // Check if at least one image is provided
      if (
        imageFiles.every((file) => file === null) &&
        imagePreviews.every((preview) => !preview || !preview.startsWith("http"))
      ) {
        toast({
          variant: "destructive",
          title: "Image required",
          description: "Please add at least one product image",
        })
        setLoading(false)
        return
      }

      // Check if there are any file errors
      if (fileErrors.some((error) => error !== null)) {
        toast({
          variant: "destructive",
          title: "Invalid files",
          description: "Please fix the file errors before submitting",
        })
        setLoading(false)
        return
      }

      // Upload images
      const imageUrls = await uploadImages()

      if (imageUrls.length === 0) {
        toast({
          variant: "destructive",
          title: "Upload failed",
          description: "Failed to upload any images. Please try again.",
        })
        setLoading(false)
        return
      }

      // Validate discount price if provided
      if (values.discount_price !== undefined && values.discount_price >= values.price) {
        toast({
          variant: "destructive",
          title: "Invalid discount",
          description: "Discount price must be less than the regular price",
        })
        setLoading(false)
        return
      }

      const productData = {
        ...values,
        images: imageUrls,
        image: imageUrls[0], // For backward compatibility
      }

      if (productId && productId !== "new") {
        // Update existing product
        await updateProduct(productId, productData)
        toast({
          title: "Product updated",
          description: "The product has been updated successfully",
        })
      } else {
        // Create new product
        await createProduct(productData)
        toast({
          title: "Product created",
          description: "The product has been created successfully",
        })
      }

      router.push("/admin/products")
    } catch (error) {
      console.error("Error saving product:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save product",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter product name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.length === 0 ? (
                      <SelectItem value="no-categories" disabled>
                        No categories available
                      </SelectItem>
                    ) : (
                      categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Regular Price</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="discount_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Discount Price (Optional)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Leave empty for no discount"
                    value={field.value === undefined ? "" : field.value}
                    onChange={(e) => {
                      const value = e.target.value
                      field.onChange(value === "" ? undefined : Number.parseFloat(value))
                    }}
                  />
                </FormControl>
                <FormDescription>Must be less than regular price</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stock</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="md:col-span-2">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter product description" className="min-h-[120px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="product-images">Product Images (1-4)</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Add up to 4 images for your product. The first image will be used as the main product image. Accepted
              formats: JPEG, PNG, GIF, WebP, SVG. Maximum file size: 2MB.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {imageFiles.map((_, index) => (
                <div key={index} className="space-y-2">
                  <div
                    className={`relative border-2 rounded-md p-4 h-[200px] flex flex-col items-center justify-center transition-colors ${
                      fileErrors[index]
                        ? "border-red-500"
                        : dragOver[index] === 1
                          ? "border-primary border-dashed bg-primary/5"
                          : imagePreviews[index]
                            ? "border-muted"
                            : "border-dashed border-muted-foreground/50"
                    }`}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragLeave={(e) => handleDragLeave(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                  >
                    {imagePreviews[index] ? (
                      <div className="relative w-full h-full">
                        <img
                          src={imagePreviews[index] || ""}
                          alt={`Product preview ${index + 1}`}
                          className="h-full w-full object-contain"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-0 right-0 h-6 w-6"
                          onClick={() => clearImage(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>

                        {/* Show progress bar if upload is in progress */}
                        {uploadProgress[index] > 0 && uploadProgress[index] < 100 && (
                          <div className="absolute bottom-0 left-0 right-0 bg-background/80 p-2">
                            <Progress value={uploadProgress[index]} className="h-2" />
                            <p className="text-xs text-center mt-1">{uploadProgress[index].toFixed(0)}%</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <input
                          id={`product-image-${index}`}
                          type="file"
                          accept={ALLOWED_IMAGE_TYPES.join(",")}
                          onChange={(e) => handleImageChange(e, index)}
                          className="hidden"
                        />
                        <label
                          htmlFor={`product-image-${index}`}
                          className="flex flex-col items-center justify-center cursor-pointer w-full h-full"
                        >
                          <div className="flex flex-col items-center justify-center text-muted-foreground">
                            <Upload className="h-10 w-10 mb-2" />
                            <p className="text-sm font-medium">Image {index + 1}</p>
                            <p className="text-xs text-center mt-1">Click or drag and drop</p>
                          </div>
                        </label>
                      </>
                    )}
                  </div>

                  {fileErrors[index] && (
                    <Alert variant="destructive" className="py-2">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle className="text-xs">Error</AlertTitle>
                      <AlertDescription className="text-xs">{fileErrors[index]}</AlertDescription>
                    </Alert>
                  )}
                </div>
              ))}
            </div>
          </div>

          <FormField
            control={form.control}
            name="featured"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Featured Product</FormLabel>
                  <FormDescription>This product will be displayed on the home page.</FormDescription>
                </div>
              </FormItem>
            )}
          />
        </div>

        <div className="flex flex-wrap gap-4">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : productId ? "Update Product" : "Create Product"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  )
}
