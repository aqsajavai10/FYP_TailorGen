import { Button } from "@/components/ui/button"

export function FeaturedSection() {
  return (
    <section className="py-16 bg-amber-50 dark:bg-amber-900/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Featured Collection</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover our handpicked selection of premium products designed for your needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((item) => (
            <div key={item} className="bg-white dark:bg-amber-900/40 rounded-lg overflow-hidden shadow-md">
              <div className="h-64 bg-amber-100 dark:bg-amber-800/30"></div>
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">Premium Product</h3>
                <p className="text-muted-foreground mb-4">High-quality materials and exceptional craftsmanship.</p>
                <Button
                  variant="outline"
                  className="border-amber-800 text-amber-800 hover:bg-amber-800 hover:text-white dark:border-amber-400 dark:text-amber-400 dark:hover:bg-amber-400 dark:hover:text-amber-950"
                >
                  View Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
