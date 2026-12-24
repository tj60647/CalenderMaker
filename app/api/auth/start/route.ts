/**
 * Start Signing In
 * 
 * The Sign in button links here. We send the person to WorkOS, which emails
 * them a code. WorkOS then sends them back to /api/auth/callback.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { getSignInUrl } from '@workos-inc/authkit-nextjs';
import { NextResponse, type NextRequest } from 'next/server';
import { signInReady } from '@/lib/access/invited';

/**
 * GET /api/auth/start
 * 
 * @param request - The incoming request
 * @returns A redirect to WorkOS, or home when sign-in is not set up
 */
export async function GET(request: NextRequest) {
  if (!signInReady()) return NextResponse.redirect(new URL('/', request.url));

  // The site can have more than one address, but WorkOS returns people to just
  // one. A cookie set here is needed there, so start from that same address.
  const home = new URL(process.env.NEXT_PUBLIC_WORKOS_REDIRECT_URI!);
  if (request.headers.get('host') !== home.host) {
    return NextResponse.redirect(new URL('/api/auth/start', home));
  }

  return NextResponse.redirect(await getSignInUrl({ returnTo: '/' }));
}
