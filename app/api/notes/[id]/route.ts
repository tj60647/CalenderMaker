/**
 * Single Note API Route
 * 
 * Changes or deletes one note in a signed-in person's calendar.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { NextResponse } from 'next/server';
import type { CalendarNote } from '@/types';
import { cleanChanges } from '@/lib/notes/clean';
import { forInvitedPerson, refuse } from '@/lib/notes/respond';
import { savedNotesTable } from '@/lib/repositories/supabase.repository';

/** Next.js gives the [id] part of the address as a promise */
interface NoteAddress {
  params: Promise<{ id: string }>;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** PATCH /api/notes/:id: change some fields */
export async function PATCH(request: Request, { params }: NoteAddress) {
  return forInvitedPerson(request, async (email) => {
    const { id } = await params;
    const changes = cleanChanges(await request.json().catch(() => null));
    if (Object.keys(changes).length === 0) return refuse('There is nothing to change.', 400);

    // Both checks use the person's own address, so nobody can reach another
    // person's note by guessing its id.
    if (!UUID.test(id) || !(await savedNotesTable.getById(id, email))) return refuse('That note is not there.', 404);

    const note = await savedNotesTable.update(id, changes as Partial<CalendarNote>, email);
    return NextResponse.json({ note });
  });
}

/** DELETE /api/notes/:id: delete a note */
export async function DELETE(request: Request, { params }: NoteAddress) {
  return forInvitedPerson(request, async (email) => {
    const { id } = await params;
    const deleted = UUID.test(id) && (await savedNotesTable.delete(id, email));
    return NextResponse.json({ deleted });
  });
}
