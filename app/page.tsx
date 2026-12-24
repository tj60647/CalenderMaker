/**
 * Home Page
 * 
 * Shows the saved calendar to someone who is signed in and invited, and the two
 * ways in to everyone else.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 * @updated 2026-12-24 - Two ways in
 */

import { CalendarApp } from '@/components/calendar/CalendarApp';
import { WaysIn } from '@/components/front/WaysIn';
import { signInReady } from '@/lib/access/invited';
import { currentPerson } from '@/lib/access/person';

/**
 * Home page component
 * 
 * This runs on the server, so a visitor's browser never receives the saved
 * calendar page unless the server has checked who they are.
 */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const person = await currentPerson();
  if (person.status === 'invited') return <CalendarApp calendar="saved" email={person.email} />;

  const { notice } = await searchParams;
  return (
    <WaysIn
      signInReady={signInReady()}
      notInvitedEmail={person.status === 'not-invited' ? person.email : undefined}
      signInFailed={notice === 'failed'}
    />
  );
}
