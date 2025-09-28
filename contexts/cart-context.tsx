"use client"

import { createContext, useContext, useReducer, useEffect, useState, type ReactNode } from "react"
import { useAuth } from "@/contexts/auth-context"
import { supabase } from "@/lib/supabase"
import { useToast } from "@/components/ui/use-toast"

interface CartItem {
  id: string
  name: string
  price: number
  image: string
  quantity: number
  size?: string
  color?: string
}

interface CartState {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  isLoading: boolean
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } }
  | { type: "CLEAR_CART" }
  | { type: "LOAD_CART"; payload: CartItem[] }
  | { type: "SET_LOADING"; payload: boolean }

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isLoading: false,
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find(
        (item) =>
          item.id === action.payload.id && item.size === action.payload.size && item.color === action.payload.color,
      )

      let newItems: CartItem[]
      if (existingItem) {
        newItems = state.items.map((item) =>
          item.id === action.payload.id && item.size === action.payload.size && item.color === action.payload.color
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item,
        )
      } else {
        newItems = [...state.items, action.payload]
      }

      const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0)
      const totalPrice = newItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

      return { ...state, items: newItems, totalItems, totalPrice }
    }

    case "REMOVE_ITEM": {
      const newItems = state.items.filter((item) => item.id !== action.payload)
      const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0)
      const totalPrice = newItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

      return { ...state, items: newItems, totalItems, totalPrice }
    }

    case "UPDATE_QUANTITY": {
      const newItems = state.items.map((item) =>
        item.id === action.payload.id ? { ...item, quantity: action.payload.quantity } : item,
      )
      const totalItems = newItems.reduce((sum, item) => sum + item.quantity, 0)
      const totalPrice = newItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

      return { ...state, items: newItems, totalItems, totalPrice }
    }

    case "CLEAR_CART":
      return { ...state, items: [], totalItems: 0, totalPrice: 0 }

    case "LOAD_CART": {
      const totalItems = action.payload.reduce((sum, item) => sum + item.quantity, 0)
      const totalPrice = action.payload.reduce((sum, item) => sum + item.price * item.quantity, 0)

      return { ...state, items: action.payload, totalItems, totalPrice }
    }

    case "SET_LOADING":
      return { ...state, isLoading: action.payload }

    default:
      return state
  }
}

interface CartContextType extends CartState {
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => Promise<void>
  removeItem: (id: string) => Promise<void>
  updateQuantity: (id: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  syncCart: () => Promise<void>
  subtotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)
  const { user } = useAuth()
  const { toast } = useToast()
  const [initialSyncDone, setInitialSyncDone] = useState(false)
  const [localCartLoaded, setLocalCartLoaded] = useState(false)

  // Calculate subtotal
  const subtotal = state.totalPrice

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
      try {
        const cartItems = JSON.parse(savedCart)
        if (Array.isArray(cartItems)) {
          dispatch({ type: "LOAD_CART", payload: cartItems })
          console.log("Loaded local cart:", cartItems.length, "items")
        }
      } catch (error) {
        console.error("Error loading cart from localStorage:", error)
        localStorage.removeItem("cart")
      }
    }
    setLocalCartLoaded(true)
  }, [])

  // Save cart to localStorage whenever it changes (only when not logged in)
  useEffect(() => {
    if (!user) {
      localStorage.setItem("cart", JSON.stringify(state.items))
    }
  }, [state.items, user])

  // Listen for user sign-in events to sync cart
  useEffect(() => {
    const handleUserSignIn = (event: Event) => {
      const customEvent = event as CustomEvent<{ userId: string }>
      const { userId } = customEvent.detail
      if (userId && state.items.length > 0) {
        console.log("User signed in event detected, syncing cart...")
        // Force a sync with a slight delay to ensure auth context is fully updated
        setTimeout(() => {
          syncCart(true)
        }, 500)
      }
    }

    if (typeof window !== "undefined") {
      window.addEventListener("user-signed-in", handleUserSignIn)
      return () => {
        window.removeEventListener("user-signed-in", handleUserSignIn)
      }
    }
  }, [state.items])

  // Handle user authentication changes
  useEffect(() => {
    const handleAuthChange = async () => {
      // Only proceed if local cart is loaded
      if (!localCartLoaded) return

      if (user && !initialSyncDone) {
        console.log("User authenticated, syncing cart...")
        await syncCart(true)
        setInitialSyncDone(true)
      } else if (!user) {
        // Reset the sync flag when user logs out
        setInitialSyncDone(false)
      }
    }

    handleAuthChange()
  }, [user, localCartLoaded, initialSyncDone])

  // Fetch user's cart from database
  const fetchUserCart = async () => {
    if (!user) return []

    try {
      dispatch({ type: "SET_LOADING", payload: true })

      // Fetch cart items with product details
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          id,
          product_id,
          quantity,
          size,
          color,
          products (
            name,
            price,
            image
          )
        `)
        .eq("user_id", user.id)

      if (error) {
        throw error
      }

      if (data && data.length > 0) {
        // Transform the data to match our CartItem interface
        const cartItems = data.map((item) => ({
          id: item.product_id,
          name: (item.products as any)?.name || "Product",
          price: (item.products as any)?.price || 0,
          image: (item.products as any)?.image || "/placeholder.svg",
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        }))

        console.log("Fetched user cart from DB:", cartItems.length, "items")
        return cartItems
      }

      return []
    } catch (error) {
      console.error("Error fetching user cart:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load your cart from the server",
      })
      return []
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  // Sync local cart with database when user logs in
  const syncCart = async (isInitialSync = false) => {
    if (!user) return

    try {
      dispatch({ type: "SET_LOADING", payload: true })
      console.log("Starting cart sync process...")

      // Get local cart items
      const localItems = [...state.items]
      console.log("Local cart items:", localItems.length)

      // Fetch user's cart from database
      const dbItems = await fetchUserCart()
      console.log("Database cart items:", dbItems.length)

      // If both are empty, nothing to do
      if (localItems.length === 0 && dbItems.length === 0) {
        console.log("Both carts are empty, nothing to sync")
        dispatch({ type: "SET_LOADING", payload: false })
        return
      }

      // Merge the carts
      const mergedItems: CartItem[] = []
      const processedIds = new Set<string>()

      // First, process all local items
      for (const localItem of localItems) {
        const itemKey = `${localItem.id}-${localItem.size || ""}-${localItem.color || ""}`

        // Find matching item in DB
        const dbItem = dbItems.find(
          (item) => item.id === localItem.id && item.size === localItem.size && item.color === localItem.color,
        )

        if (dbItem) {
          // Merge quantities
          mergedItems.push({
            ...localItem,
            quantity: localItem.quantity + dbItem.quantity,
          })
        } else {
          // Keep local item as is
          mergedItems.push(localItem)
        }

        processedIds.add(itemKey)
      }

      // Then add any DB items that weren't in local cart
      for (const dbItem of dbItems) {
        const itemKey = `${dbItem.id}-${dbItem.size || ""}-${dbItem.color || ""}`

        if (!processedIds.has(itemKey)) {
          mergedItems.push(dbItem)
        }
      }

      console.log("Merged cart items:", mergedItems.length)

      // Update the database with merged items
      if (mergedItems.length > 0) {
        // First delete all existing items
        const { error: deleteError } = await supabase.from("cart_items").delete().eq("user_id", user.id)

        if (deleteError) {
          throw deleteError
        }

        // Then insert all merged items
        const itemsToInsert = mergedItems.map((item) => ({
          user_id: user.id,
          product_id: item.id,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        }))

        const { error: insertError } = await supabase.from("cart_items").insert(itemsToInsert)

        if (insertError) {
          throw insertError
        }
      }

      // Update local state with merged items
      dispatch({ type: "LOAD_CART", payload: mergedItems })

      // Clear localStorage cart since it's now synced to the database
      if (isInitialSync) {
        localStorage.removeItem("cart")
      }

      // Show success message
      if (isInitialSync && (localItems.length > 0 || dbItems.length > 0)) {
        toast({
          title: "Cart synced",
          description: `Your cart now has ${mergedItems.length} item(s)`,
        })
      }

      console.log("Cart sync completed successfully")
    } catch (error) {
      console.error("Error syncing cart:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to sync your cart. Please try again.",
      })
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const addItem = async (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    const newItem = { ...item, quantity: item.quantity || 1 }
    dispatch({ type: "ADD_ITEM", payload: newItem })

    // If user is logged in, also update database
    if (user) {
      try {
        const { data: existingItem } = await supabase
          .from("cart_items")
          .select("quantity")
          .eq("user_id", user.id)
          .eq("product_id", item.id)
          .eq("size", item.size || null)
          .eq("color", item.color || null)
          .maybeSingle()

        if (existingItem) {
          // Update existing item
          await supabase
            .from("cart_items")
            .update({ quantity: existingItem.quantity + newItem.quantity })
            .eq("user_id", user.id)
            .eq("product_id", item.id)
            .eq("size", item.size || null)
            .eq("color", item.color || null)
        } else {
          // Insert new item
          await supabase.from("cart_items").insert({
            user_id: user.id,
            product_id: item.id,
            quantity: newItem.quantity,
            size: item.size,
            color: item.color,
          })
        }
      } catch (error) {
        console.error("Error updating cart in database:", error)
      }
    }
  }

  const removeItem = async (id: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: id })

    // If user is logged in, also update database
    if (user) {
      try {
        await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", id)
      } catch (error) {
        console.error("Error removing item from database:", error)
      }
    }
  }

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id)
    } else {
      dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } })

      // If user is logged in, also update database
      if (user) {
        try {
          await supabase.from("cart_items").update({ quantity }).eq("user_id", user.id).eq("product_id", id)
        } catch (error) {
          console.error("Error updating quantity in database:", error)
        }
      }
    }
  }

  const clearCart = async () => {
    dispatch({ type: "CLEAR_CART" })

    // If user is logged in, also clear database
    if (user) {
      try {
        console.log("Clearing cart from database for user:", user.id)
        const { error } = await supabase.from("cart_items").delete().eq("user_id", user.id)
        if (error) {
          console.error("Error clearing cart in database:", error)
        } else {
          console.log("Cart cleared from database successfully")
        }
      } catch (error) {
        console.error("Error clearing cart in database:", error)
      }
    } else {
      // Clear localStorage for guest users
      console.log("Clearing cart from localStorage")
      localStorage.removeItem("cart")
    }
  }

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        syncCart,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
