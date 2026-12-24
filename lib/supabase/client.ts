/**
 * Supabase Client
 * 
 * Connects the server to the database. The browser never connects to it: it asks
 * our own API routes, and they check who is asking first.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-09
 * @updated 2026-12-24 - Server only
 */

import 'server-only';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Are the database settings there?
 * 
 * @returns true when the server can connect
 */
export function isSupabaseConfigured(): boolean {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/**
 * Connect to the database as the server
 * 
 * The service role key can read and change every row, so it must never reach the
 * browser. The 'server-only' import above makes the build fail if it would.
 * 
 * @returns A Supabase client
 * @throws {Error} When the settings are missing
 */
export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error('The database is not set up. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
