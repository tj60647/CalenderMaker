/**
 * Sign Out Action
 * 
 * A server action: a function that a form in the browser can run on the server.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

'use server';

import { signOut } from '@workos-inc/authkit-nextjs';
import { signInReady } from '@/lib/access/invited';
import { redirect } from 'next/navigation';

/**
 * Sign out here and at WorkOS
 * 
 * Ending the WorkOS session too means the next person on a shared computer is
 * asked for a code of their own.
 */
export async function signOutAction(): Promise<void> {
  if (!signInReady()) redirect('/');
  const home = new URL('/', process.env.NEXT_PUBLIC_WORKOS_REDIRECT_URI);
  await signOut({ returnTo: home.toString() });
}
