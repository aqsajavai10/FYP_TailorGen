"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

interface AutoSliderProps {
  children: React.ReactNode[]
  interval?: number
  showArrows?: boolean
  itemWidth?: number
  className?: string
}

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
]

export default function AutoSlider({
  children,
  interval = 5000,
  showArrows = true,
  itemWidth = 280,
  className = "",
}: AutoSliderProps) {
  const [autoRotate, setAutoRotate] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const sliderRef = useRef<HTMLDivElement>(null)
  const autoRotateIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const totalItems = children.length
  const [isAnimating, setIsAnimating] = useState(false)
  const visibleItems = 1 // Assuming only one item is visible at a time. Adjust as needed.
  const autoPlay = autoRotate // Rename autoRotate to autoPlay for consistency with the update
  const autoPlayInterval = interval // Rename interval to autoPlayInterval for consistency with the update
  const containerRef = useRef<HTMLDivElement>(null)

  const scroll = useCallback(
    (direction: "left" | "right") => {
      if (sliderRef.current && !isAnimating) {
        setIsAnimating(true)
        const { current } = sliderRef

        let newIndex = currentIndex
        if (direction === "left") {
          newIndex = Math.max(0, currentIndex - 1)
        } else {
          newIndex = Math.min(totalItems - 1, currentIndex + 1)

          // Loop back to beginning if we're at the end
          if (newIndex === totalItems - 1 && direction === "right" && autoRotate) {
            setTimeout(() => {
              setCurrentIndex(0)
              current.scrollTo({ left: 0, behavior: "smooth" })
            }, interval / 2)
          }
        }

        setCurrentIndex(newIndex)

        // Calculate the scroll position
        const scrollAmount = newIndex * (itemWidth + 24) // itemWidth + gap
        current.scrollTo({ left: scrollAmount, behavior: "smooth" })

        // Reset the auto-rotation timer when manually scrolling
        if (autoRotateIntervalRef.current) {
          clearInterval(autoRotateIntervalRef.current)
          if (autoRotate) {
            autoRotateIntervalRef.current = setInterval(() => {
              scroll("right")
            }, interval)
          }
        }

        // Reset animation flag after transition
        setTimeout(() => setIsAnimating(false), 500)
      }
    },
    [currentIndex, totalItems, itemWidth, interval, autoRotate, isAnimating],
  )

  // Set up auto-rotation
  // Remove this useEffect that handles auto-rotation
  // useEffect(() => {
  //   if (autoRotate && totalItems > 1) {
  //     autoRotateIntervalRef.current = setInterval(() => {
  //       scroll("right")
  //     }, interval)
  //   }

  //   return () => {
  //     if (autoRotateIntervalRef.current) {
  //       clearInterval(autoRotateIntervalRef.current)
  //     }
  //   }
  // }, [autoRotate, currentIndex, interval, scroll, totalItems])

  // Add a check for when we reach the end of the slider
  // Remove this useEffect that handles looping back to beginning
  // useEffect(() => {
  //   if (autoPlay && containerRef.current) {
  //     const interval = setInterval(() => {
  //       const container = containerRef.current
  //       if (!container) return

  //       const isAtEnd = currentIndex >= children.length - visibleItems

  //       if (isAtEnd) {
  //         // If at the end, smoothly transition back to the first slide
  //         setCurrentIndex(0)
  //       } else {
  //         // Otherwise, move to the next slide
  //         setCurrentIndex((prev) => prev + 1)
  //       }
  //     }, autoPlayInterval)

  //     return () => clearInterval(interval)
  //   }
  // }, [autoPlay, currentIndex, children, visibleItems, autoPlayInterval])

  // Enhance the transition when looping back to the beginning
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.transition = "transform 0.5s ease-in-out"
      containerRef.current.style.transform = `translateX(-${currentIndex * (100 / visibleItems)}%)`
    }
  }, [currentIndex, visibleItems])

  return (
    <div
      className={`relative group ${className}`}
      // Remove these handlers
      // onMouseEnter={() => setAutoRotate(false)}
      // onMouseLeave={() => setAutoRotate(true)}
    >
      <div
        ref={containerRef}
        className="flex gap-6 overflow-x-auto pb-4 hide-scrollbar scroll-smooth snap-x snap-mandatory"
      >
        {children.map((child, index) => (
          <motion.div
            key={index}
            className={`min-w-[${itemWidth}px] w-[${itemWidth}px] flex-shrink-0 snap-center`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
          >
            {child}
          </motion.div>
        ))}
      </div>

      {showArrows && totalItems > 1 && (
        <>
          <AnimatePresence>
            {currentIndex > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="bg-background/80 backdrop-blur-sm text-foreground rounded-full h-10 w-10 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 -ml-5"
                  onClick={() => scroll("left")}
                  disabled={isAnimating}
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {currentIndex < totalItems - 1 && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="bg-background/80 backdrop-blur-sm text-foreground rounded-full h-10 w-10 shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 -mr-5"
                  onClick={() => scroll("right")}
                  disabled={isAnimating}
                  aria-label="Scroll right"
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Pagination dots */}
      {totalItems > 1 && (
        <div className="flex justify-center gap-1 mt-2">
          {Array.from({ length: totalItems }).map((_, idx) => (
            <button
              key={idx}
              className={`h-1.5 rounded-full transition-all hover:scale-110 active:scale-90 ${
                currentIndex === idx ? "w-6 bg-primary" : "w-1.5 bg-primary/30"
              }`}
              onClick={() => {
                setCurrentIndex(idx)
                if (sliderRef.current) {
                  sliderRef.current.scrollTo({
                    left: idx * (itemWidth + 24),
                    behavior: "smooth",
                  })
                }
              }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
