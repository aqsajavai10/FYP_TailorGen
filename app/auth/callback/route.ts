import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")
  const isPopup = requestUrl.searchParams.get("popup") === "true"

  if (code) {
    const cookieStore = cookies()
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore })

    try {
      await supabase.auth.exchangeCodeForSession(code)

      // Get the redirect URL from the state parameter if available
      const redirectTo = requestUrl.searchParams.get("redirect_to") || "/"

      // Get the origin from the request URL to ensure we're using the correct domain
      const origin = requestUrl.origin

      // If this is a popup authentication, return HTML that will communicate with the opener window
      if (isPopup) {
        return new Response(
          `
          <!DOCTYPE html>
          <html>
            <head><title>Authentication Successful</title></head>
            <body>
              <script>
                // Use the current origin to ensure we're posting to the correct domain
                const currentOrigin = "${origin}";
                window.opener && window.opener.postMessage({ type: 'AUTH_COMPLETE', success: true }, currentOrigin);
                window.close();
              </script>
              <p>Authentication successful! You can close this window.</p>
            </body>
          </html>
          `,
          {
            headers: { "Content-Type": "text/html" },
          },
        )
      }

      // Otherwise, redirect to the home page or the redirect URL
      // Make sure we use the full URL with the correct origin
      return NextResponse.redirect(new URL(redirectTo, origin))
    } catch (error) {
      console.error("Error exchanging code for session:", error)

      // Get the origin from the request URL
      const origin = requestUrl.origin

      // Handle error in popup
      if (isPopup) {
        return new Response(
          `
          <!DOCTYPE html>
          <html>
            <head><title>Authentication Failed</title></head>
            <body>
              <script>
                // Use the current origin to ensure we're posting to the correct domain
                const currentOrigin = "${origin}";
                window.opener && window.opener.postMessage({ type: 'AUTH_COMPLETE', success: false }, currentOrigin);
                window.close();
              </script>
              <p>Authentication failed. You can close this window.</p>
            </body>
          </html>
          `,
          {
            headers: { "Content-Type": "text/html" },
          },
        )
      }

      // Redirect to login page with error
      return NextResponse.redirect(new URL("/login?error=auth_callback_error", origin))
    }
  }

  // If no code is present, redirect to the home page
  return NextResponse.redirect(new URL("/", requestUrl.origin))
}
