/**
 * Notes API Route
 * 
 * Reads a signed-in person's calendar, and adds a note to it.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { NextResponse } from 'next/server';
import { cleanNewNote, MAX_SAVED_NOTES } from '@/lib/notes/clean';
import { forInvitedPerson, refuse } from '@/lib/notes/respond';
import { savedNotesTable } from '@/lib/repositories/supabase.repository';

/** GET /api/notes: every note in the calendar */
export async function GET(request: Request) {
  return forInvitedPerson(request, async (email) =>
    NextResponse.json({ notes: await savedNotesTable.getAll(email) })
  );
}

/** POST /api/notes: add one note */
export async function POST(request: Request) {
  return forInvitedPerson(request, async (email) => {
    const note = cleanNewNote(await request.json().catch(() => null));
    if (!note) return refuse('A note needs a date and some text.', 400);

    const existing = await savedNotesTable.getAll(email);
    if (existing.length >= MAX_SAVED_NOTES) return refuse('This calendar is full.', 409);

    return NextResponse.json({ note: await savedNotesTable.create(note, email) }, { status: 201 });
  });
}
