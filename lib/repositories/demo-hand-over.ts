/**
 * Demo Hand-over
 * 
 * When someone signs in after using the demo, we offer to bring their demo
 * calendar along. This file finds it, moves it, and remembers a 'no'.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import type { CalendarNote } from '@/types';
import { DEMO_USER_ID, demoNotes, savedNotes } from './index';

const DECLINED_KEY = 'timetwin_demo_declined';

/**
 * Find demo notes that could come along
 * 
 * @returns The notes, or an empty list when there are none or the person said no
 */
export async function demoNotesToBring(): Promise<CalendarNote[]> {
  if (localStorage.getItem(DECLINED_KEY)) return [];
  return demoNotes.getAll(DEMO_USER_ID);
}

/**
 * Move the demo notes into the saved calendar
 * 
 * We clear the browser's copy only after the server says the notes are saved.
 * 
 * @param notes - The notes from demoNotesToBring()
 */
export async function bringDemoNotes(notes: CalendarNote[]): Promise<void> {
  await savedNotes.addAll(notes);
  for (const note of notes) await demoNotes.delete(note.id, DEMO_USER_ID);
}

/** Remember that the person wants to start empty. The demo stays as it is. */
export function declineDemoNotes(): void {
  localStorage.setItem(DECLINED_KEY, 'yes');
}
