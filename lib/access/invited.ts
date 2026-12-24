/**
 * Who Is Invited
 * 
 * TimeTwin has two ways in. Anyone can use the demo. Signing in is for people
 * on a list, and this file reads that list and the sign-in settings.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

/** The settings sign-in needs. Without all of them, only the demo is offered. */
const SIGN_IN_SETTINGS = ['WORKOS_CLIENT_ID', 'WORKOS_API_KEY', 'WORKOS_COOKIE_PASSWORD', 'ALLOWED_EMAILS'] as const;

/**
 * Can people sign in on this copy of the site?
 * 
 * A new copy of the project has no WorkOS settings yet. We check here, so the
 * demo still works and the sign-in button can say why it is off.
 * 
 * @returns true when every setting is there
 */
export function signInReady(): boolean {
  // Next.js copies NEXT_PUBLIC_ values into the code when it builds, and it only
  // finds them when they are written out in full like this.
  const redirectUri = process.env.NEXT_PUBLIC_WORKOS_REDIRECT_URI;
  // WorkOS's library refuses a cookie password shorter than 32 characters
  const passwordIsLongEnough = (process.env.WORKOS_COOKIE_PASSWORD ?? '').length >= 32;
  return !!redirectUri && passwordIsLongEnough && SIGN_IN_SETTINGS.every((name) => !!process.env[name]?.trim());
}

/**
 * Is this email address on the invited list?
 * 
 * The list is read on every request, so taking someone off it ends their
 * access at once, even if they are still signed in.
 * 
 * @param email - The address WorkOS checked with an emailed code
 * @returns true when the address is on the list
 */
export function isInvited(email: string): boolean {
  const list = (process.env.ALLOWED_EMAILS ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((address) => address.toLowerCase());
  return list.includes(email.trim().toLowerCase());
}
