/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // In development, proxy the Vite client app so it can be embedded via iframe
    if (process.env.NODE_ENV === 'development') {
      return [
        {
          source: '/customizer/embed/:path*',
          destination: 'http://localhost:5173/:path*',
        },
      ]
    }
    return []
  },
}

export default nextConfig
