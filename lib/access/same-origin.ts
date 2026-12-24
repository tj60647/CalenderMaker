/**
 * Same Origin Check
 * 
 * A browser sends the sign-in cookie with every request to this site, even when
 * another site's page makes the request. So before changing anything, we check
 * that the request came from one of our own pages.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

/**
 * Did this request come from one of our own pages?
 * 
 * Browsers add an Origin header to every request that changes something, and a
 * page cannot fake it. No header means we cannot tell, so we refuse.
 * 
 * @param request - The incoming request
 * @returns true when the page and the server have the same address
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
