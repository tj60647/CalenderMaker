/**
 * Demo Visitor
 * 
 * Recognizes a demo visitor, so their messages can be counted.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import 'server-only';

import { randomUUID } from 'crypto';
import type { NextRequest } from 'next/server';

const COOKIE = 'timetwin_visitor';
const THIRTY_DAYS = 30 * 24 * 60 * 60;

/** A demo visitor, and the cookie to set when they are new */
export interface Visitor {
  id: string;
  network: string;
  setCookie: string | null;
}

/**
 * Recognize a visitor, or give a new one an id
 * 
 * The id is random and says nothing about the person. Clearing it gives someone
 * a new share, which is why there is also a limit for each network.
 * 
 * @param request - The incoming request
 * @returns The visitor
 */
export function recognizeVisitor(request: NextRequest): Visitor {
  // Vercel sets this header itself, so a visitor cannot choose its value
  const network = request.headers.get('x-real-ip') ?? 'unknown';
  const known = request.cookies.get(COOKIE)?.value;
  if (known && /^[0-9a-f-]{36}$/.test(known)) return { id: known, network, setCookie: null };

  const id = randomUUID();
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  // HttpOnly hides the cookie from scripts in the page
  const setCookie = `${COOKIE}=${id}; Path=/; Max-Age=${THIRTY_DAYS}; HttpOnly; SameSite=Lax${secure}`;
  return { id, network, setCookie };
}
