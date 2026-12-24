/**
 * Message Counter
 * 
 * Counts assistant messages on the server, where a visitor cannot reset them.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import 'server-only';

import { createHmac } from 'crypto';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/client';
import { DAILY_LIMITS } from './limits';

/** Who sent the message */
export type Sender = { kind: 'saved'; email: string } | { kind: 'demo'; visitor: string; network: string };

/** One count, and how far it may go */
interface Count {
  for: string;
  limit: number;
}

/** What happened when we tried to count a message */
export interface TakeResult {
  allowed: boolean;
  /** Messages this person has left today */
  left: number;
  /** true when the person still has messages, but everyone's share is used up */
  sharedLimitReached: boolean;
}

/** Counts for a developer's own computer, which may have no database */
const memory = new Map<string, number>();

/** Forget the counts on this computer. The tests use it to start fresh. */
export function resetLocalCounts(): void {
  memory.clear();
}

/**
 * Can messages be counted here?
 * 
 * Without counting there are no limits, so on the live site the assistant stays
 * off until the database is ready.
 */
export function canCount(): boolean {
  return isSupabaseConfigured() || process.env.NODE_ENV !== 'production';
}

/**
 * Scramble a name before storing it
 * 
 * We only need to know that two messages came from the same place, not where
 * that is. The key makes it impossible to test guesses against the table.
 */
function scramble(value: string): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || 'local-development';
  return createHmac('sha256', key).update(`timetwin-usage:${value}`).digest('hex').slice(0, 32);
}

/** List the counts a message adds to. The sender's own count comes first. */
function countsFor(sender: Sender): Count[] {
  if (sender.kind === 'saved') {
    return [{ for: `person:${scramble(sender.email)}`, limit: DAILY_LIMITS.person }];
  }
  return [
    { for: `visitor:${scramble(sender.visitor)}`, limit: DAILY_LIMITS.demoVisitor },
    { for: `network:${scramble(sender.network)}`, limit: DAILY_LIMITS.demoNetwork },
    { for: 'demo:everyone', limit: DAILY_LIMITS.demoEveryone },
  ];
}

/** Today's date in UTC, as YYYY-MM-DD */
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * How many messages does this sender have left today?
 * 
 * @param sender - Who is asking
 * @returns A number from 0 to their limit
 */
export async function messagesLeft(sender: Sender): Promise<number> {
  const [own] = countsFor(sender);
  let used = memory.get(`${today()} ${own.for}`) ?? 0;

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin()
      .from('cm_usage')
      .select('used')
      .eq('day', today())
      .eq('counted_for', own.for)
      .maybeSingle();
    if (error) throw new Error(`Could not read the message count: ${error.message}`);
    used = data?.used ?? 0;
  }
  return Math.max(0, own.limit - used);
}

/**
 * Count one message, if the limits allow it
 * 
 * @param sender - Who is sending it
 * @returns Whether it may be sent, and how many are left after it
 */
export async function takeMessage(sender: Sender): Promise<TakeResult> {
  const counts = countsFor(sender);
  let reached: number;

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin().rpc('cm_take_message', { p_counts: counts });
    if (error) throw new Error(`Could not count the message: ${error.message}`);
    reached = data as number;
  } else {
    const keys = counts.map((count) => `${today()} ${count.for}`);
    // findIndex gives -1 when nothing is full, so adding 1 matches the database
    reached = counts.findIndex((count, i) => (memory.get(keys[i]) ?? 0) >= count.limit) + 1;
    if (reached === 0) keys.forEach((key) => memory.set(key, (memory.get(key) ?? 0) + 1));
  }

  return { allowed: reached === 0, left: await messagesLeft(sender), sharedLimitReached: reached > 1 };
}
