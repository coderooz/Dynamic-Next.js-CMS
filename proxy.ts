import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Gates the UserDev dashboard and the settings API. Page routes redirect to
// /login (preserving the destination); API routes get a 401 JSON instead.
// NOTE (Next.js 16): Middleware was renamed to Proxy — same functionality,
// file lives at the project root as proxy.ts. next-auth's withAuth is
// runtime-agnostic (JWT via getToken) and works here unchanged.
export default withAuth(
  function middleware(req) {
    if (req.nextUrl.pathname.startsWith("/api/") && !req.nextauth.token) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        if (req.nextUrl.pathname.startsWith("/api/")) return true; // handled above
        return !!token;
      },
    },
    pages: { signIn: "/login" },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/api/settings/:path*"],
};
