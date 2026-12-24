/**
 * Proxy (formerly Middleware)
 * 
 * NOTE: In Next.js 16+, `middleware.ts` was renamed to `proxy.ts`.
 * 
 * This runs before every page. It reads the sign-in cookie and keeps a signed-in
 * person signed in. It does not block anyone: the front page and the demo are
 * open, and each server route checks who is asking for itself.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-28
 */

import { authkitProxy } from '@workos-inc/authkit-nextjs';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { signInReady } from '@/lib/access/invited';

const readSignIn = authkitProxy();

/**
 * Read the sign-in cookie, if sign-in is set up
 * 
 * @param request - The incoming request
 * @param event - Next.js's own event object, passed along
 * @returns The response that lets the request continue
 */
export default function proxy(request: NextRequest, event: NextFetchEvent) {
  // Without the WorkOS settings the library throws, which would break the demo
  if (!signInReady()) return NextResponse.next();
  return readSignIn(request, event);
}

export const config = {
  // Every page and API route, except Next.js's own files and static files
  matcher: ['/((?!_next|.*\\..*).*)'],
};
