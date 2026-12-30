import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const url = req.nextUrl
      // Allow auth pages unauthenticated
      if (
        url.pathname.startsWith("/auth") ||
        url.pathname.startsWith("/api/auth")
      ) {
        return true
      }
      // Everything else requires a signed-in user
      return !!token
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
})

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
}
