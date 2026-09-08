import { auth } from "@/auth";

export const proxy = auth((request) => {
  const isLoggedIn = !!request.auth;
  const pathname = request.nextUrl.pathname;

  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/room");

  const isAuthRoute =
    pathname === "/login" ||
    pathname === "/register";

  // Protected route without authentication
  if (isProtectedRoute && !isLoggedIn) {
    return Response.redirect(
      new URL("/login", request.nextUrl)
    );
  }

  // Logged-in user shouldn't see auth pages
  if (isLoggedIn && isAuthRoute) {
    return Response.redirect(
      new URL("/dashboard", request.nextUrl)
    );
  }

  return;
});

export const config = {
  matcher: [
    /*
     * Run Proxy on application pages.
     * Skip API routes and Next.js internals/assets.
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};