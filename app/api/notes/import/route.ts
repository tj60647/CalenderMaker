/**
 * Bring Demo Notes API Route
 * 
 * Adds a demo calendar to a signed-in person's saved calendar, in one step.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { NextResponse } from 'next/server';
import { cleanNewNote, MAX_DEMO_NOTES, MAX_SAVED_NOTES } from '@/lib/notes/clean';
import { forInvitedPerson, refuse } from '@/lib/notes/respond';
import { savedNotesTable } from '@/lib/repositories/supabase.repository';
import { getSupabaseAdmin } from '@/lib/supabase/client';

/** POST /api/notes/import: add many notes, all of them or none */
export async function POST(request: Request) {
  return forInvitedPerson(request, async (email) => {
    const body = await request.json().catch(() => null);
    const sent: unknown[] = Array.isArray(body?.notes) ? body.notes : [];
    if (sent.length > MAX_DEMO_NOTES) return refuse(`Only ${MAX_DEMO_NOTES} notes can come along at once.`, 413);

    const notes = sent.map(cleanNewNote);
    // Refuse instead of skipping: the browser clears its copy after this, so a
    // skipped note would be lost.
    if (notes.length === 0 || notes.includes(null)) return refuse('Some demo notes could not be read.', 400);

    const existing = await savedNotesTable.getAll(email);
    if (existing.length + notes.length > MAX_SAVED_NOTES) return refuse('This calendar is full.', 409);

    // Every row needs the same columns, or the database rejects the list
    const rows = notes.map((note) => ({
      user_id: email,
      date: note!.date,
      notes: note!.notes,
      summary: note!.summary ?? null,
      category: note!.category ?? null,
      color: note!.color ?? null,
      time: note!.time ?? null,
      duration: note!.duration ?? null,
    }));
    const { error } = await getSupabaseAdmin().from('cm_notes').insert(rows);
    if (error) throw new Error(error.message);
    return NextResponse.json({ added: rows.length });
  });
}
