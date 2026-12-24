/**
 * Demo Page
 * 
 * The whole app, open to anyone. The calendar stays in the visitor's browser.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CalendarApp } from '@/components/calendar/CalendarApp';
import { signInReady } from '@/lib/access/invited';
import { currentPerson } from '@/lib/access/person';

export const metadata: Metadata = { title: 'TimeTwin demo' };

// The sign-in settings can change, so do not freeze this page when building
export const dynamic = 'force-dynamic';

/** Demo page component. Someone who is signed in goes to their saved calendar. */
export default async function DemoPage() {
  const person = await currentPerson();
  if (person.status === 'invited') redirect('/');
  return <CalendarApp calendar="demo" signInReady={signInReady()} />;
}
