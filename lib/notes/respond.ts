/**
 * Notes Request Helpers
 * 
 * Every notes route starts and ends the same way, so that part lives here.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import 'server-only';

import { NextResponse } from 'next/server';
import { currentPerson } from '@/lib/access/person';
import { isSameOrigin } from '@/lib/access/same-origin';

/**
 * Run a notes route for the person who is signed in
 * 
 * @param request - The incoming request
 * @param work - What to do. It gets the person's email address.
 * @returns The answer, or a refusal
 */
export async function forInvitedPerson(
  request: Request,
  work: (email: string) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    if (request.method !== 'GET' && !isSameOrigin(request)) {
      return refuse('This request did not come from TimeTwin.', 403);
    }
    const person = await currentPerson();
    if (person.status === 'signed-out') return refuse('Please sign in again.', 401);
    if (person.status === 'not-invited') return refuse('This address is not on the invited list.', 403);
    return await work(person.email);
  } catch (error) {
    // The details go to the server's log. The person gets something they can use.
    console.error('[Notes] Request failed:', error);
    return refuse('Could not reach your calendar. Please try again.', 500);
  }
}

/**
 * Say no, with a reason
 * 
 * @param error - A sentence the person can understand
 * @param status - The HTTP status code
 */
export function refuse(error: string, status: number): NextResponse {
  return NextResponse.json({ error }, { status });
}
