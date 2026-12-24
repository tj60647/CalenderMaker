/**
 * Calendar Picture
 * 
 * A message landing on a day. The one orange day is the thing that is
 * happening. The colors come from the front page, so it works in light and dark.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

/** Decoration only, so screen readers skip it */
export function CalendarPicture() {
  return (
    <svg viewBox="-163.3 -86.8 352.5 250.5" fill="none" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" width="260">
      <defs>
      <pattern id="d-tt" width="4" height="4" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r=".85" fill="var(--ink)"/>
      </pattern>
      </defs>
      <g transform="matrix(1 0.43 -1 0.43 0 15.5)">
      <rect width="176" height="150" rx="10" fill="url(#d-tt)"/>
      </g>
      <g transform="matrix(1 0.43 -1 0.43 0 0)">
      <rect x="0" y="0" width="176" height="150" rx="10" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2.5"/>
      </g>
      <path d="M-144.1 64.5L170.1 75.7L170.1 63.7L-144.1 52.5Z" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2.5"/>
      <g transform="matrix(1 0.43 -1 0.43 0 -12)">
      <rect x="0" y="0" width="176" height="150" rx="10" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2.5"/>
      </g>
      <g transform="matrix(1 0.43 -1 0.43 0 -6.8)">
      <rect x="0" y="0" width="164" height="138" rx="6" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2.5"/>
      </g>
      <path d="M-134.5 52.5L160.5 63.7L160.5 58.7L-134.5 47.5Z" fill="var(--ink)" stroke="var(--ink)" strokeWidth="2.5"/>
      <g transform="matrix(1 0.43 -1 0.43 0 -11.8)">
      <rect x="0" y="0" width="164" height="138" rx="6" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5"/>
      </g>
      <g transform="matrix(1 0.43 -1 0.43 0 -11.8)">
      <rect x="0" y="0" width="164" height="22" rx="0" fill="var(--ink)" stroke="var(--ink)" strokeWidth="0"/>
      <circle cx="18" cy="11" r="3" fill="var(--paper)"/>
      <circle cx="146" cy="11" r="3" fill="var(--paper)"/>
      <rect x="14" y="32" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="38" y="32" width="18" height="18" rx="2" fill="var(--ink)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="62" y="32" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="86" y="32" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="110" y="32" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="134" y="32" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="14" y="58" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="38" y="58" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="62" y="58" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="86" y="58" width="18" height="18" rx="2" fill="var(--happening)" stroke="var(--happening)" strokeWidth="1.8"/>
      <rect x="110" y="58" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="134" y="58" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="14" y="84" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="38" y="84" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="62" y="84" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="86" y="84" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="110" y="84" width="18" height="18" rx="2" fill="var(--ink)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="134" y="84" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="14" y="110" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="38" y="110" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="62" y="110" width="18" height="18" rx="2" fill="var(--ink)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="86" y="110" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="110" y="110" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      <rect x="134" y="110" width="18" height="18" rx="2" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.8"/>
      </g>
      <path d="M25 58.1L25 14.1" stroke="var(--ink)" strokeWidth="2" strokeDasharray="3 6"/>
      <g transform="matrix(1 0.43 0 1 -1 -78.8)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -2 -78.4)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -3 -78)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -4 -77.5)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -5 -77.1)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -6 -76.7)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -7 -76.2)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -8 -75.8)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -9 -75.4)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--ink)"/>
      </g>
      <g transform="matrix(1 0.43 0 1 -10 -74.9)">
      <path d="M10 0H62Q72 0 72 10V40Q72 50 62 50H34L20 64V50H10Q0 50 0 40V10Q0 0 10 0Z" stroke="var(--ink)" strokeWidth="2.5" fill="var(--paper)"/>
      <path d="M14 18L58 18" stroke="var(--ink)" strokeWidth="3.4"/>
      <path d="M14 31L44 31" stroke="var(--ink)" strokeWidth="3.4"/>
      </g>
    </svg>
  );
}
