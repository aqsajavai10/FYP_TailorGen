import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Empty middleware that doesn't do any redirects
export async function middleware(req: NextRequest) {
  return NextResponse.next()
}

// Remove admin routes from the matcher
export const config = {
  matcher: [], // Empty matcher - don't match any routes
}
