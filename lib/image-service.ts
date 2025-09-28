// Import necessary libraries
import { supabase } from "@/lib/supabase"

// Allowed image types
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"]
export const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB

// Validate image file
export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  // Check if file is an image
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Invalid file type. Please upload only image files (JPEG, PNG, GIF, WebP, SVG).",
    }
  }

  // Check file size (limit to 2MB)
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: "File too large. Image size should be less than 2MB.",
    }
  }

  return { valid: true }
}

// Upload image to storage
export const uploadImage = async (
  file: File,
  folder = "general",
  onProgress?: (progress: number) => void,
): Promise<string | null> => {
  try {
    // Validate file before uploading
    const validation = validateImageFile(file)
    if (!validation.valid) {
      throw new Error(validation.error)
    }

    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log("Supabase not configured, returning mock URL")
      // Return a mock URL for development
      return `/placeholder.svg?height=300&width=300&text=${encodeURIComponent(file.name)}`
    }

    // Generate a unique file name
    const fileExt = file.name.split(".").pop()
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`
    const filePath = `${folder}/${fileName}`

    // Upload the file
    const { data, error } = await supabase.storage.from("images").upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      onUploadProgress: (progress) => {
        if (onProgress) {
          const percent = (progress.loaded / progress.total) * 100
          onProgress(percent)
        }
      },
    })

    if (error) {
      console.error("Error uploading image:", error)
      return null
    }

    // Get the public URL
    const { data: publicUrlData } = supabase.storage.from("images").getPublicUrl(data.path)

    return publicUrlData.publicUrl
  } catch (error) {
    console.error("Error in uploadImage:", error)
    return null
  }
}

// Delete image from storage
export const deleteImage = async (url: string): Promise<boolean> => {
  try {
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log("Supabase not configured, skipping image deletion")
      return true
    }

    // Extract the path from the URL
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split("/")
    const bucketName = pathParts[1]
    const filePath = pathParts.slice(2).join("/")

    // Delete the file
    const { error } = await supabase.storage.from(bucketName).remove([filePath])

    if (error) {
      console.error("Error deleting image:", error)
      return false
    }

    return true
  } catch (error) {
    console.error("Error in deleteImage:", error)
    return false
  }
}
