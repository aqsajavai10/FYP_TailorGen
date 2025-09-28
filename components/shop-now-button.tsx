import Link from "next/link"

interface ShopNowButtonProps {
  href: string
  className?: string
}

export function ShopNowButton({ href, className = "" }: ShopNowButtonProps) {
  return (
    <Link
      href={href}
      className={`shop-now-button px-6 py-3 rounded-md font-medium text-center inline-block ${className}`}
    >
      Shop Now
    </Link>
  )
}
