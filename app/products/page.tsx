"use client"

import { useEffect, useState, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { SlidersHorizontal, X, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { supabase } from "@/lib/supabase"
import ProductCard from "@/components/product-card"
import { motion } from "framer-motion"
import { DualRangeSlider } from "@/components/ui/dual-range-slider"
import { useDebounce } from "@/hooks/use-debounce"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import Link from "next/link"
import Image from "next/image"

interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  category_id: string
  stock: number
  featured: boolean
}

interface Category {
  id: string
  name: string
}

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [maxPrice, setMaxPrice] = useState(1000)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [showSearchPopover, setShowSearchPopover] = useState(false)

  const debouncedSearchQuery = useDebounce(searchQuery, 300)

  // Initialize from URL params
  useEffect(() => {
    const categoryParam = searchParams.get("category")
    if (categoryParam) {
      setSelectedCategories([categoryParam])
    }

    const searchParam = searchParams.get("search")
    if (searchParam) {
      setSearchQuery(searchParam)
    }
  }, [searchParams])

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase.from("categories").select("id, name")

        if (error) {
          console.error("Error fetching categories:", error)
          return
        }

        setCategories(data || [])
      } catch (error) {
        console.error("Error fetching categories:", error)
      }
    }

    fetchCategories()
  }, [])

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)

        let query = supabase.from("products").select("*")

        // Apply category filter if selected
        if (selectedCategories.length > 0) {
          query = query.in("category_id", selectedCategories)
        }

        const { data, error } = await query

        if (error) {
          console.error("Error fetching products:", error)
          throw error
        }

        // Find the maximum price for the slider
        if (data && data.length > 0) {
          const highestPrice = Math.max(...data.map((product) => product.price))
          setMaxPrice(Math.ceil(highestPrice * 1.2)) // Set max price a bit higher than the highest product
          setPriceRange([0, Math.ceil(highestPrice * 1.2)])
        }

        setProducts(data || [])
      } catch (error) {
        console.error("Error fetching products:", error)
        // Use placeholder data on error
        const placeholders = [
          {
            id: "1",
            name: "Sample Product 1",
            description: "This is a sample product description",
            price: 19.99,
            image: "/placeholder.svg?height=300&width=300",
            category_id: "1",
            stock: 10,
            featured: true,
          },
          {
            id: "2",
            name: "Sample Product 2",
            description: "This is another sample product description",
            price: 29.99,
            image: "/placeholder.svg?height=300&width=300",
            category_id: "2",
            stock: 5,
            featured: false,
          },
        ]
        setProducts(placeholders)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [selectedCategories])

  // Search suggestions effect
  useEffect(() => {
    const fetchSearchSuggestions = async () => {
      if (!debouncedSearchQuery || debouncedSearchQuery.length < 2) {
        setSearchResults([])
        return
      }

      try {
        setIsSearching(true)
        const { data, error } = await supabase
          .from("products")
          .select("id, name, price, image")
          .ilike("name", `%${debouncedSearchQuery}%`)
          .limit(5)

        if (error) {
          console.error("Error fetching search suggestions:", error)
          return
        }

        setSearchResults(
          (data || []).map((item) => ({
            ...item,
            description: "",
            category_id: "",
            stock: 0,
            featured: false,
          })),
        )
        setShowSearchPopover(data && data.length > 0)
      } catch (error) {
        console.error("Error fetching search suggestions:", error)
      } finally {
        setIsSearching(false)
      }
    }

    fetchSearchSuggestions()
  }, [debouncedSearchQuery])

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchPopover(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const searchRef = useRef<HTMLDivElement>(null)

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(categoryId)) {
        return prev.filter((id) => id !== categoryId)
      } else {
        return [...prev, categoryId]
      }
    })
  }

  const handlePriceRangeChange = (value: [number, number]) => {
    setPriceRange(value)
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setPriceRange([0, maxPrice])
    setSearchQuery("")
  }

  const filteredProducts = products
    .filter(
      (product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase())),
    )
    .filter((product) => product.price >= priceRange[0] && product.price <= priceRange[1])

  const FilterContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">Filters</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-8 text-xs transition-all duration-200 hover:bg-primary/10"
        >
          <X className="mr-1 h-3 w-3" />
          Clear all
        </Button>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3">Categories</h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox
                id={`category-${category.id}`}
                checked={selectedCategories.includes(category.id)}
                onCheckedChange={() => handleCategoryChange(category.id)}
              />
              <Label htmlFor={`category-${category.id}`} className="text-sm">
                {category.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3">Price Range</h3>
        <DualRangeSlider
          min={0}
          max={maxPrice}
          step={1}
          value={priceRange}
          onValueChange={handlePriceRangeChange}
          formatValue={(value) => `$${value}`}
        />
      </div>
    </div>
  )

  return (
    <div className="container py-8 px-4 md:py-12 md:px-6 mx-auto">
      <h1 className="text-2xl font-bold mb-6">All Products</h1>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Mobile filter button */}
        <div className="flex md:hidden items-center justify-between mb-4">
          <Popover open={showSearchPopover} onOpenChange={setShowSearchPopover}>
            <PopoverTrigger asChild>
              <div className="relative w-full mr-2">
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-8 transition-all duration-200 focus:border-primary/50"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-[calc(100vw-2rem)] p-0" align="start">
              {isSearching ? (
                <div className="p-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full mt-2" />
                  <Skeleton className="h-10 w-full mt-2" />
                </div>
              ) : searchResults.length > 0 ? (
                <div className="py-2">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.id}`}
                      onClick={() => setShowSearchPopover(false)}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-muted transition-colors"
                    >
                      <div className="w-10 h-10 relative flex-shrink-0 overflow-hidden rounded-md">
                        <Image
                          src={product.image || "/placeholder.svg?height=40&width=40"}
                          alt={product.name}
                          className="object-cover w-full h-full"
                          width={40}
                          height={40}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">${product.price.toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="p-4 text-center">
                  <p className="text-sm text-muted-foreground">No products found</p>
                </div>
              ) : null}
            </PopoverContent>
          </Popover>

          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="flex-shrink-0 transition-all duration-200 hover:bg-primary/10"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[80vw] sm:w-[350px]">
              <SheetHeader className="mb-4">
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <FilterContent />
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop filters */}
        <div className="hidden md:block w-64 flex-shrink-0">
          <FilterContent />
        </div>

        {/* Products grid */}
        <div className="flex-1">
          {/* Desktop search */}
          <div className="hidden md:flex items-center mb-6">
            <div className="relative flex-1 max-w-md" ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setShowSearchPopover(true)
                  }}
                  onFocus={() => setShowSearchPopover(true)}
                  className="pl-10 pr-8"
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Search suggestions dropdown */}
              {showSearchPopover && (
                <Popover open={showSearchPopover} onOpenChange={setShowSearchPopover}>
                  <PopoverContent className="w-[400px] p-0" align="start">
                    {isSearching ? (
                      <div className="p-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full mt-2" />
                        <Skeleton className="h-10 w-full mt-2" />
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="py-2">
                        {searchResults.map((product) => (
                          <Link
                            key={product.id}
                            href={`/products/${product.id}`}
                            onClick={() => setShowSearchPopover(false)}
                            className="flex items-center gap-3 px-4 py-2 hover:bg-muted transition-colors"
                          >
                            <div className="w-10 h-10 relative flex-shrink-0 overflow-hidden rounded-md">
                              <Image
                                src={product.image || "/placeholder.svg?height=40&width=40"}
                                alt={product.name}
                                className="object-cover w-full h-full"
                                width={40}
                                height={40}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{product.name}</p>
                              <p className="text-xs text-muted-foreground">${product.price.toFixed(2)}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : searchQuery.length >= 2 ? (
                      <div className="p-4 text-center">
                        <p className="text-sm text-muted-foreground">No products found</p>
                      </div>
                    ) : null}
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>

          {/* Results count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} found
            </p>

            {/* Active filters display */}
            {(selectedCategories.length > 0 || searchQuery || priceRange[0] > 0 || priceRange[1] < maxPrice) && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-xs">
                <X className="mr-1 h-3 w-3" />
                Clear filters
              </Button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="aspect-square w-full rounded-lg" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="text-xl font-medium mb-2"
              >
                No products found
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="text-muted-foreground mb-6 max-w-md"
              >
                We couldn't find any products matching your criteria. Try adjusting your filters or search term.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <Button onClick={clearFilters} className="transition-all duration-200 hover:scale-105">
                  Clear Filters
                </Button>
              </motion.div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
