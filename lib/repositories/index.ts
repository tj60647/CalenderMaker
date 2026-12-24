/**
 * Repository Factory and Exports
 * 
 * This is the ONLY file the browser code imports from to read or save notes.
 * 
 * TimeTwin has two kinds of calendar:
 * - a demo calendar, kept in the visitor's own browser
 * - a saved calendar, kept on the server for someone who is signed in
 * 
 * Both have the same interface, so the rest of the app works with either.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 * @updated 2026-12-24 - One repository for each way in
 */

import { CalendarNote } from '@/types';
import { ApiNotesRepository } from './api.repository';
import { INotesRepository } from './base.repository';
import { LocalStorageRepository } from './localStorage.repository';

/** Which calendar someone is using */
export type CalendarKind = 'demo' | 'saved';

/** The name on every demo note. Each browser has its own storage, so one is enough. */
export const DEMO_USER_ID = 'demo';

/** Notes in this browser */
export const demoNotes: INotesRepository = new LocalStorageRepository<CalendarNote>('notes');

/** Notes on the server */
export const savedNotes = new ApiNotesRepository();

/**
 * Get the repository for a kind of calendar
 * 
 * @param kind - 'demo' or 'saved'
 * @returns Where that calendar's notes are kept
 */
export function repositoryFor(kind: CalendarKind): INotesRepository {
  return kind === 'demo' ? demoNotes : savedNotes;
}
