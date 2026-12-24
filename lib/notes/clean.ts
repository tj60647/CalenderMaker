/**
 * Clean Notes
 * 
 * Notes arrive from browsers, so the server cannot trust their shape. These
 * functions keep only the fields we know, at sensible sizes.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import type { CalendarNote } from '@/types';

/** The parts of a note a person can write. The rest is set by the storage. */
export type NoteFields = Omit<CalendarNote, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

/** Changes to a note. null means "clear this field". */
export type NoteChanges = { [Field in keyof NoteFields]?: NoteFields[Field] | null };

/** The most notes one calendar can hold on the server. Supabase returns 1000 rows at most. */
export const MAX_SAVED_NOTES = 1000;

/** The most notes a demo calendar can send with a message, or bring along */
export const MAX_DEMO_NOTES = 500;

const MAX_NOTE_LENGTH = 5000;
const MAX_SHORT_LENGTH = 200;

/**
 * Is this a real date, written YYYY-MM-DD?
 * 
 * JavaScript turns February 30 into March 2, so we turn the date back into text
 * and check that it did not change.
 */
function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** Is this text with something in it, and not too long? */
function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

/** One check for each field, so adding a field means adding one line */
const FIELD_CHECKS: Record<keyof NoteFields, (value: unknown) => boolean> = {
  date: isDate,
  notes: (value) => isText(value, MAX_NOTE_LENGTH),
  summary: (value) => isText(value, MAX_SHORT_LENGTH),
  category: (value) => isText(value, MAX_SHORT_LENGTH),
  color: (value) => typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value),
  time: (value) => typeof value === 'string' && /^([01]?\d|2[0-3]):[0-5]\d$/.test(value),
  duration: (value) => Number.isInteger(value) && (value as number) > 0 && (value as number) <= 24 * 60,
};

/**
 * Keep the fields that pass their check, and drop the others
 * 
 * @param input - Anything at all
 * @returns The good fields. null is kept, because it clears a field.
 */
export function cleanChanges(input: unknown): NoteChanges {
  if (typeof input !== 'object' || input === null) return {};
  const source = input as Record<string, unknown>;
  const kept: Record<string, unknown> = {};

  for (const [field, passes] of Object.entries(FIELD_CHECKS)) {
    const value = source[field];
    // A note always needs its date and its text, so those two cannot be cleared
    const canClear = field !== 'date' && field !== 'notes';
    if ((value === null && canClear) || passes(value)) kept[field] = value;
  }
  return kept as NoteChanges;
}

/**
 * Turn unknown input into a new note
 * 
 * @param input - Anything at all
 * @returns The note's fields, or null when its date or text is missing
 */
export function cleanNewNote(input: unknown): NoteFields | null {
  const fields = Object.fromEntries(
    Object.entries(cleanChanges(input)).filter(([, value]) => value !== null)
  ) as Partial<NoteFields>;
  return fields.date && fields.notes ? (fields as NoteFields) : null;
}

/**
 * Read the calendar a demo visitor sends along with a chat message
 * 
 * A demo calendar lives in the visitor's browser, so the server cannot look it
 * up. The ids are kept, because the assistant uses them to change notes.
 * 
 * @param input - Anything at all
 * @returns The notes that make sense
 */
export function cleanDemoNotes(input: unknown): CalendarNote[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_DEMO_NOTES).flatMap((item) => {
    const fields = cleanNewNote(item);
    const id = (item as { id?: unknown } | null)?.id;
    if (!fields || !isText(id, 100)) return [];
    return [{ ...fields, id, user_id: 'demo', created_at: '', updated_at: '' }];
  });
}
