import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import createMiddleware from '@workspace/i18n/middleware'
import { routing } from '@workspace/i18n/routing'

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)', 
  '/sign-up(.*)', 
  '/',
])

const clerkAuth = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect()
  }

  // TODO: Check if user has access to the admin portal
})

const intlMiddleware = createMiddleware(routing)

export default function middleware(req: any, event: any) {
  // First run i18n middleware
  const intlResponse = intlMiddleware(req)
  if (intlResponse) {
    return intlResponse
  }
  
  // Then run Clerk middleware
  return clerkAuth(req, event)
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}