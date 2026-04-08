import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/** Route berikut memerlukan sesi Clerk; data API tetap harus di-scope `userId` di server. */
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/ingredients(.*)",
  "/recipes(.*)",
  "/inventory(.*)",
  "/reports(.*)",
  /** Export CSV — wajib sesi sebelum sampai ke route handler. */
  "/api/reports(.*)",
]);

export default clerkMiddleware((auth, req) => {
  if (isProtectedRoute(req)) auth.protect();
});

export const config = {
  matcher: [
    // run for all routes except next internals / static
    "/((?!_next|.*\\..*).*)",
    "/api/(.*)",
  ],
};

