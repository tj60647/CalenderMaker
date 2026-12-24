/**
 * Finish Signing In
 * 
 * WorkOS sends people back here after they enter their emailed code.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { handleAuth } from '@workos-inc/authkit-nextjs';
import { NextResponse } from 'next/server';

/**
 * GET /api/auth/callback
 * 
 * The library checks the answer from WorkOS and sets the sign-in cookie. If
 * something goes wrong, we go back to the front page, which explains.
 */
export const GET = handleAuth({
  returnPathname: '/',
  onError: ({ request }) => NextResponse.redirect(new URL('/?notice=failed', request.url)),
});
