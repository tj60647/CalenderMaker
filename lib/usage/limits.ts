/**
 * Message Limits
 * 
 * The assistant is free to use, but OpenRouter allows only so many free requests
 * each day for the whole account. These limits share them out. One message can
 * take several requests, because the assistant looks at the calendar first.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

/** Messages allowed in one day. A day starts at midnight UTC, as at OpenRouter. */
export const DAILY_LIMITS = {
  /** One demo visitor */
  demoVisitor: 12,
  /** One network. A whole class can share one, so this is much higher. */
  demoNetwork: 120,
  /** Everyone using the demo, together */
  demoEveryone: 150,
  /** One signed-in person */
  person: 60,
} as const;
