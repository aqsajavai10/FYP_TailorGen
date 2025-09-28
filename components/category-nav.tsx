import Link from "next/link"

interface CategoryNavProps {
  categories: {
    id: string
    name: string
    slug: string
  }[]
  currentCategory?: string
}

export function CategoryNav({ categories, currentCategory }: CategoryNavProps) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Shop by Category</h2>
      <ul className="space-y-3">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/categories/${category.slug}`}
              className={`text-lg font-medium relative pb-1 inline-block ${
                currentCategory === category.id ? "font-bold" : ""
              }`}
            >
              {category.name}
              {currentCategory === category.id && (
                <span className="absolute bottom-0 left-0 w-full h-1 category-underline"></span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
