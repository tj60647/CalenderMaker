/**
 * Current Person
 * 
 * Answers one question for the server: who is making this request?
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import 'server-only';

import { withAuth } from '@workos-inc/authkit-nextjs';
import { isInvited, signInReady } from './invited';

/** Someone who is signed in and invited, someone signed in but not invited, or nobody. */
export type CurrentPerson =
  | { status: 'invited'; email: string }
  | { status: 'not-invited'; email: string }
  | { status: 'signed-out' };

/**
 * Find out who is making this request
 * 
 * WorkOS says who someone is. The invited list says whether they are let in.
 * We need both answers, so every server route asks this function.
 * 
 * @returns The person, or 'signed-out'
 */
export async function currentPerson(): Promise<CurrentPerson> {
  if (!signInReady()) return { status: 'signed-out' };

  const { user } = await withAuth();
  if (!user) return { status: 'signed-out' };

  // Lowercase, because this address is also the name on the person's notes
  const email = user.email.trim().toLowerCase();
  const letIn = user.emailVerified && isInvited(email);
  return { status: letIn ? 'invited' : 'not-invited', email };
}
