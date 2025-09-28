"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/components/ui/use-toast"

interface WishlistContextType {
  items: any[]
  addItem: (productId: string) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  isItemInWishlist: (productId: string) => boolean
  loading: boolean
  syncWishlist: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextType>({
  items: [],
  addItem: async () => {},
  removeItem: async () => {},
  isItemInWishlist: () => false,
  loading: false,
  syncWishlist: async () => {},
})

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  // Set mounted state
  useEffect(() => {
    setMounted(true)
  }, [])

  // Fetch wishlist items when user changes
  useEffect(() => {
    if (user && mounted) {
      fetchWishlistItems()
    } else if (!user && mounted) {
      // Clear wishlist when user logs out
      setItems([])
    }
  }, [user, mounted])

  const fetchWishlistItems = async () => {
    if (!user) return

    try {
      setLoading(true)

      const { data, error } = await supabase
        .from("wishlist")
        .select(`
          id,
          product_id,
          products (
            id,
            name,
            price,
            description,
            image
          )
        `)
        .eq("user_id", user.id)

      if (error) {
        throw error
      }

      if (data) {
        setItems(data)
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load your wishlist",
      })
    } finally {
      setLoading(false)
    }
  }

  const addItem = useCallback(
    async (productId: string) => {
      if (!user) {
        toast({
          variant: "destructive",
          title: "Authentication required",
          description: "Please sign in to add items to your wishlist",
        })
        return
      }

      try {
        setLoading(true)

        // Check if item already exists in wishlist
        const { data: existingItem } = await supabase
          .from("wishlist")
          .select("id")
          .eq("user_id", user.id)
          .eq("product_id", productId)
          .maybeSingle()

        if (existingItem) {
          // Item already in wishlist
          toast({
            title: "Already in wishlist",
            description: "This item is already in your wishlist",
          })
          return
        }

        // Optimistically update UI first
        const { data: productData } = await supabase.from("products").select("*").eq("id", productId).single()

        if (productData) {
          setItems((prevItems) => [
            ...prevItems,
            { id: `temp-${Date.now()}`, product_id: productId, products: productData },
          ])
        }

        // Add item to wishlist in database
        const { error } = await supabase.from("wishlist_items").insert({
          user_id: user.id,
          product_id: productId,
        })

        if (error) {
          throw error
        }

        // Fetch updated wishlist to ensure consistency
        await fetchWishlistItems()

        toast({
          title: "Added to wishlist",
          description: "Item has been added to your wishlist",
        })
      } catch (error: any) {
        console.error("Error adding to wishlist:", error, JSON.stringify(error))
        toast({
          variant: "destructive",
          title: "Error",
          description: error?.message || JSON.stringify(error) || "Failed to add item to wishlist",
        })

        // Revert optimistic update on error
        await fetchWishlistItems()
      } finally {
        setLoading(false)
      }
    },
    [user, toast],
  )

  const removeItem = useCallback(
    async (productId: string) => {
      if (!user) return

      try {
        setLoading(true)

        // Optimistically update UI
        setItems((prevItems) => prevItems.filter((item) => item.product_id !== productId))

        // Remove item from wishlist
        const { error } = await supabase.from("wishlist").delete().eq("user_id", user.id).eq("product_id", productId)

        if (error) {
          throw error
        }

        toast({
          title: "Removed from wishlist",
          description: "Item has been removed from your wishlist",
        })
      } catch (error) {
        console.error("Error removing from wishlist:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to remove item from wishlist",
        })

        // Revert optimistic update on error
        await fetchWishlistItems()
      } finally {
        setLoading(false)
      }
    },
    [user, toast],
  )

  const isItemInWishlist = useCallback(
    (productId: string) => {
      return items.some((item) => item.product_id === productId)
    },
    [items],
  )

  return (
    <WishlistContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        isItemInWishlist,
        loading,
        syncWishlist: fetchWishlistItems,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => useContext(WishlistContext)
