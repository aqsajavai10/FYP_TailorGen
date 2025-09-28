"use client"

import { Suspense } from "react"
import Link from "next/link"
import BannerSlider from "@/components/banner-slider"
import { Button } from "@/components/ui/button"
import FeaturedProducts from "@/components/featured-products"
import CategoriesWithProducts from "@/components/categories-with-products"
import NewsletterForm from "@/components/newsletter-form"
import ChatAssistant from "@/components/chat-assistant"
import { ArrowRight } from "lucide-react"
import { motion } from "framer-motion"
import { Skeleton } from "@/components/ui/skeleton"

// Animation variants for sections
const sectionVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
}

export default function Home() {
  return (
    <div className="flex flex-col gap-16 py-8 max-w-7xl mx-auto">
      <motion.section
        className="container px-4 mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Welcome to TailorGen</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your one-stop shop for customized products and premium fashion
          </p>
        </div>
        <BannerSlider />
      </motion.section>

      <motion.section
        className="container px-4 mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight relative">
            Featured Products
            <span className="absolute -bottom-2 left-0 w-20 h-1 bg-amber-800 dark:bg-amber-600 rounded-full"></span>
          </h2>
          <Button variant="outline" asChild className="group">
            <Link href="/products">
              View All
              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
        <Suspense fallback={<FeaturedProductsSkeleton />}>
          <FeaturedProducts />
        </Suspense>
      </motion.section>

      <motion.section
        className="container px-4 mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
      >
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-8 relative">
          Shop by Category
          <span className="absolute -bottom-2 left-0 w-20 h-1 bg-amber-800 dark:bg-amber-600 rounded-full"></span>
        </h2>
        <Suspense fallback={<CategoriesSkeleton />}>
          <CategoriesWithProducts />
        </Suspense>
      </motion.section>

      <motion.section
        className="container px-4 py-12 mx-auto"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
      >
        <NewsletterForm />
      </motion.section>

      <ChatAssistant />
    </div>
  )
}

function FeaturedProductsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, index) => (
        <div key={index} className="space-y-2 h-[350px]">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-12">
      {[...Array(3)].map((_, index) => (
        <div key={index} className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-10 w-24" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {[...Array(4)].map((_, idx) => (
              <Skeleton key={idx} className="min-w-[280px] w-[280px] h-[350px] rounded-lg flex-shrink-0" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
