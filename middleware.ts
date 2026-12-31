import { clerkMiddleware } from "@clerk/nextjs/server";

// Deliberately the ONLY job of middleware: attach + verify the Clerk session.
// No redirects, no experiments — middleware taxes every request.
// Authorization happens inside route handlers (typed, tested, logged).
export default clerkMiddleware();

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
