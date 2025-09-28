"use client"
import { useState, useEffect, useRef } from "react"
import { ShopNowButton } from "./shop-now-button"
import { ChevronLeft, ChevronRight } from "lucide-react"

const demoImages = [
  {
    url: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80",
    alt: "Fashionable woman in brown coat",
    headline: "New Collection Available Now",
    subtext: "Discover our latest products with exclusive discounts for a limited time.",
  },
  {
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    alt: "Stylish man in urban setting",
    headline: "Premium Styles for Everyone",
    subtext: "Upgrade your wardrobe with our premium, customizable fashion.",
  },
  {
    url: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80",
    alt: "Stylish man in urban setting",
    headline: "Premium Styles for Everyone",
    subtext: "Upgrade your wardrobe with our premium, customizable fashion.",
  },
  {
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    alt: "Stylish man in urban setting",
    headline: "Premium Styles for Everyone",
    subtext: "Upgrade your wardrobe with our premium, customizable fashion.",
  },
]

export function BannerSlider() {
  const [current, setCurrent] = useState(0)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const SLIDE_INTERVAL = 2000

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % demoImages.length)
    }, SLIDE_INTERVAL)
    return () => clearTimeout(timeoutRef.current!)
  }, [current])

  const goToSlide = (idx: number) => {
    setCurrent(idx)
  }

  return (
    <div className="relative w-full h-[500px] overflow-hidden rounded-lg shadow-[0_8px_32px_0_rgba(120,72,15,0.35)]">
      {/* Vertically centered navigation buttons */}
      <button
        onClick={() => setCurrent((prev) => (prev - 1 + demoImages.length) % demoImages.length)}
        aria-label="Previous slide"
        className="absolute left-6 top-1/2 -translate-y-1/2 p-2 rounded-full bg-amber-800 text-white hover:bg-amber-900 transition-colors shadow-md z-40"
        style={{ zIndex: 40 }}
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={() => setCurrent((prev) => (prev + 1) % demoImages.length)}
        aria-label="Next slide"
        className="absolute right-6 top-1/2 -translate-y-1/2 p-2 rounded-full bg-amber-800 text-white hover:bg-amber-900 transition-colors shadow-md z-40"
        style={{ zIndex: 40 }}
      >
        <ChevronRight className="w-6 h-6" />
      </button>
      {demoImages.map((img, idx) => (
        <img
          key={img.url + "-" + idx}
          src={img.url}
          alt={img.alt}
          className={`w-full h-full object-cover absolute inset-0 transition-opacity duration-700 ${current === idx ? "opacity-100 z-0" : "opacity-0 z-0"}`}
          style={{ transitionProperty: "opacity" }}
        />
      ))}
      {/* 20% brown overlay */}
      <div className="absolute inset-0 bg-[#8B5C2A] opacity-20 pointer-events-none z-10"></div>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20 p-8 text-center">
        <div className="max-w-xl">
          {demoImages[current] && (
            <>
              <h2 className="text-4xl font-bold text-white mb-4">{demoImages[current].headline}</h2>
              <p className="text-white/90 mb-6">{demoImages[current].subtext}</p>
            </>
          )}
          <ShopNowButton href="/products" className="bg-amber-800 text-white hover:bg-amber-900 mx-auto" />
        </div>
      </div>
    </div>
  )
}

export default BannerSlider
