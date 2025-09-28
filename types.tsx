export interface Category {
  id: string
  name: string
  description: string
  image: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  images?: string[]
  category_id: string
  stock: number
  featured: boolean
  discount_price?: number
}
