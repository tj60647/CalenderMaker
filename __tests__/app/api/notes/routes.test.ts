/**
 * @jest-environment node
 */

/**
 * Notes API Route Tests
 * 
 * A saved calendar is private, so most of these tests are about who is refused.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { DELETE, PATCH } from '@/app/api/notes/[id]/route';
import { POST as IMPORT } from '@/app/api/notes/import/route';
import { GET, POST } from '@/app/api/notes/route';
import { currentPerson } from '@/lib/access/person';
import { savedNotesTable } from '@/lib/repositories/supabase.repository';
import { getSupabaseAdmin } from '@/lib/supabase/client';

jest.mock('@/lib/access/person', () => ({ currentPerson: jest.fn() }));
jest.mock('@/lib/supabase/client', () => ({ getSupabaseAdmin: jest.fn() }));
jest.mock('@/lib/repositories/supabase.repository', () => ({
  savedNotesTable: { getAll: jest.fn(), getById: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
}));

const table = savedNotesTable as jest.Mocked<typeof savedNotesTable>;
const ID = '11111111-2222-4333-8444-555555555555';
const NOTE = { date: '2026-12-30', notes: 'Critique' };
const at = (id: string) => ({ params: Promise.resolve({ id }) });

/** Make a request to a notes route */
function notesRequest(method: string, body?: unknown, origin = 'https://twin.example'): Request {
  return new Request('https://twin.example/api/notes', {
    method,
    headers: { host: 'twin.example', origin },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Every route, so each refusal is checked on all of them */
const ROUTES: Array<[string, (origin?: string) => Promise<Response>]> = [
  ['read', (origin) => GET(notesRequest('GET', undefined, origin))],
  ['add', (origin) => POST(notesRequest('POST', NOTE, origin))],
  ['change', (origin) => PATCH(notesRequest('PATCH', { notes: 'New' }, origin), at(ID))],
  ['delete', (origin) => DELETE(notesRequest('DELETE', undefined, origin), at(ID))],
  ['bring', (origin) => IMPORT(notesRequest('POST', { notes: [NOTE] }, origin))],
];

describe('Notes API Routes', () => {
  const insert = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    (currentPerson as jest.Mock).mockResolvedValue({ status: 'invited', email: 'me@example.com' });
    table.getAll.mockResolvedValue([]);
    insert.mockResolvedValue({ error: null });
    (getSupabaseAdmin as jest.Mock).mockReturnValue({ from: () => ({ insert }) });
  });

  /** Nothing in the database was touched */
  function expectUntouched() {
    [...Object.values(table), insert].forEach((method) => expect(method).not.toHaveBeenCalled());
  }

  it.each(ROUTES)('%s: refuses someone who is signed out', async (_name, call) => {
    (currentPerson as jest.Mock).mockResolvedValue({ status: 'signed-out' });
    expect((await call()).status).toBe(401);
    expectUntouched();
  });

  it.each(ROUTES)('%s: refuses someone who is not invited', async (_name, call) => {
    (currentPerson as jest.Mock).mockResolvedValue({ status: 'not-invited', email: 'you@example.com' });
    expect((await call()).status).toBe(403);
    expectUntouched();
  });

  it.each(ROUTES.slice(1))('%s: refuses another site', async (_name, call) => {
    expect((await call('https://other.example')).status).toBe(403);
    expectUntouched();
  });

  it('uses the checked address for every note, whatever the page sends', async () => {
    await POST(notesRequest('POST', { ...NOTE, user_id: 'you@example.com', id: ID, extra: 1 }));
    expect(table.create).toHaveBeenCalledWith(NOTE, 'me@example.com');
  });

  it('cannot change a note that belongs to someone else', async () => {
    table.getById.mockResolvedValue(null);
    expect((await PATCH(notesRequest('PATCH', { notes: 'Mine now' }), at(ID))).status).toBe(404);
    expect(table.getById).toHaveBeenCalledWith(ID, 'me@example.com');
    expect(table.update).not.toHaveBeenCalled();
  });

  it('refuses a note without a real date or text', async () => {
    for (const bad of [null, {}, { ...NOTE, date: '2026-02-30' }, { ...NOTE, notes: '  ' }]) {
      expect((await POST(notesRequest('POST', bad))).status).toBe(400);
    }
    expect(table.create).not.toHaveBeenCalled();
  });

  it('stops at a full calendar', async () => {
    table.getAll.mockResolvedValue(Array(1000).fill(NOTE));
    expect((await POST(notesRequest('POST', NOTE))).status).toBe(409);
    expect((await IMPORT(notesRequest('POST', { notes: [NOTE] }))).status).toBe(409);
  });

  it('brings all demo notes in one insert, under the checked address', async () => {
    const response = await IMPORT(notesRequest('POST', { notes: [{ ...NOTE, user_id: 'demo' }, { ...NOTE, time: '14:00' }] }));
    expect(await response.json()).toEqual({ added: 2 });
    expect(insert).toHaveBeenCalledTimes(1);
    expect(insert.mock.calls[0][0].map((row: { user_id: string }) => row.user_id)).toEqual(['me@example.com', 'me@example.com']);
  });

  it('brings nothing when one demo note cannot be read, so none is lost', async () => {
    expect((await IMPORT(notesRequest('POST', { notes: [NOTE, { notes: 'No date' }] }))).status).toBe(400);
    expect(insert).not.toHaveBeenCalled();
  });

  it('hides database details from the person', async () => {
    table.getAll.mockRejectedValue(new Error('relation cm_notes does not exist'));
    const response = await GET(notesRequest('GET'));
    expect(response.status).toBe(500);
    expect((await response.json()).error).not.toContain('cm_notes');
  });
});
