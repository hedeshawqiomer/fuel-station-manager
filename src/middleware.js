import { NextResponse } from "next/server";
import { getSession } from "./lib/auth";

// 1. Specify protected and public routes
const protectedRoutes = ["/dashboard", "/inventory", "/sales", "/finance", "/settings"];
const publicRoutes = ["/login", "/register", "/"];

export async function middleware(req) {
  // 2. Check if the current route is protected or public
  const path = req.nextUrl.pathname;
  
  // Basic matching (e.g. /dashboard or /dashboard/something)
  const isProtectedRoute = protectedRoutes.some(p => path.startsWith(p));
  const isPublicRoute = publicRoutes.includes(path);

  // 3. Decrypt the session from the cookie
  const session = await getSession();

  // 4. Redirect to /login if the user is not authenticated and trying to access a protected route
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // 5. Redirect to /dashboard if the user IS authenticated but trying to go to login or the landing page
  if (
    isPublicRoute &&
    session &&
    !req.nextUrl.pathname.startsWith("/dashboard")
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  return NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
