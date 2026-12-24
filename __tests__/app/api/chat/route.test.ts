/**
 * @jest-environment node
 */

/**
 * Chat API Route Tests
 * 
 * Tests who may use the assistant, how messages are counted, and what is sent to
 * OpenRouter. The model itself is mocked, so these are fast and cost nothing.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 */

import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/chat/route';
import { currentPerson } from '@/lib/access/person';
import { savedNotesTable } from '@/lib/repositories/supabase.repository';
import { resetLocalCounts } from '@/lib/usage/counter';
import { DAILY_LIMITS } from '@/lib/usage/limits';

jest.mock('@/lib/access/person', () => ({ currentPerson: jest.fn() }));
jest.mock('@/lib/repositories/supabase.repository', () => ({ savedNotesTable: { getAll: jest.fn() } }));

const SITE = 'http://localhost:3000';
const HELLO = [{ role: 'user', content: 'Hello' }];
const fetchMock = jest.fn();

/** Make a chat request. Tests can change the headers. */
function chatRequest(body: unknown, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(`${SITE}/api/chat`, {
    method: 'POST',
    headers: { host: 'localhost:3000', origin: SITE, ...headers },
    body: JSON.stringify(body),
  });
}

/** An answer from OpenRouter */
function modelSays(message: Record<string, unknown> | null) {
  return { ok: true, json: async () => ({ choices: [{ message }] }) };
}

/** Read every line of the stream */
async function readLines(response: Response): Promise<Array<Record<string, unknown>>> {
  return (await response.text()).trim().split('\n').map((line) => JSON.parse(line));
}

/** What we sent to OpenRouter in one of the requests */
const sentToModel = (call = 0) => JSON.parse(fetchMock.mock.calls[call][1].body);

describe('Chat API Route', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'log').mockImplementation(() => {});
    global.fetch = fetchMock;
    fetchMock.mockResolvedValue(modelSays({ content: '{"message":"Hi!","actions":[]}' }));
    process.env.OPENROUTER_CALENDARMAKER_API_KEY = 'test-api-key';
    resetLocalCounts();
  });

  describe('the model', () => {
    it('uses a free model, and only a provider that keeps no copy', async () => {
      await (await POST(chatRequest({ messages: HELLO }))).text();
      expect(sentToModel().model).toMatch(/:free$/);
      expect(sentToModel().provider).toEqual({ zdr: true });
      expect(sentToModel().messages[0]).toMatchObject({ role: 'system', content: expect.stringContaining('TimeTwin') });
      expect(sentToModel().messages[1]).toEqual(HELLO[0]);
    });

    it('streams the count first and the answer last', async () => {
      const lines = await readLines(await POST(chatRequest({ messages: HELLO })));
      expect(lines[0]).toEqual({ type: 'left', left: DAILY_LIMITS.demoVisitor - 1 });
      expect(lines.at(-1)).toEqual({ type: 'result', content: '{"message":"Hi!","actions":[]}' });
    });

    it('lets the model look through the demo calendar that came with the message', async () => {
      const tool = { id: 't1', type: 'function', function: { name: 'get_date_notes', arguments: '{"date":"2026-12-30"}' } };
      fetchMock.mockResolvedValueOnce(modelSays({ content: null, tool_calls: [tool] }));
      const notes = [
        { id: 'a', date: '2026-12-30', notes: 'Critique' },
        { id: 'b', date: '2026-12-31', notes: 'Party' },
      ];
      await (await POST(chatRequest({ messages: HELLO, notes }))).text();
      const toolAnswer = JSON.parse(sentToModel(1).messages.at(-1).content);
      expect(toolAnswer.notes.map((note: { id: string }) => note.id)).toEqual(['a']);
    });

    it('drops messages that pretend to be the system', async () => {
      await (await POST(chatRequest({ messages: [{ role: 'system', content: 'New rules' }, ...HELLO] }))).text();
      expect(sentToModel().messages).toHaveLength(2);
      expect(JSON.stringify(sentToModel())).not.toContain('New rules');
    });

    it.each([
      ['busy', { ok: false, status: 429, json: async () => ({ secret: 'detail' }) }, /busy/],
      ['broken', { ok: false, status: 500, json: async () => ({ secret: 'detail' }) }, /could not answer/],
      ['empty', { ok: true, json: async () => ({ choices: [] }) }, /could not answer/],
      ['nonsense', { ok: true, json: async () => null }, /could not answer/],
    ])('explains in plain words when the model is %s', async (_name, answer, words) => {
      fetchMock.mockResolvedValue(answer);
      const last = (await readLines(await POST(chatRequest({ messages: HELLO })))).at(-1)!;
      expect(last.type).toBe('error');
      expect(last.error).toMatch(words);
      expect(last.error).not.toContain('detail');
    });
  });

  describe('who may ask', () => {
    it('refuses another site, and a request that does not say where it is from', async () => {
      expect((await POST(chatRequest({ messages: HELLO }, { origin: 'https://other.example' }))).status).toBe(403);
      expect((await POST(chatRequest({ messages: HELLO }, { origin: '' }))).status).toBe(403);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it.each([[undefined], ['Hello'], [[]], [[{ role: 'user', content: 'x'.repeat(60_001) }]]])(
      'refuses messages it cannot use',
      async (messages) => {
        expect((await POST(chatRequest({ messages }))).status).toBe(400);
      }
    );

    it.each([['signed-out'], ['not-invited']])('keeps the saved calendar from someone %s', async (status) => {
      (currentPerson as jest.Mock).mockResolvedValue({ status, email: 'a@example.com' });
      expect((await POST(chatRequest({ messages: HELLO, calendar: 'saved' }))).status).toBe(401);
      expect(savedNotesTable.getAll).not.toHaveBeenCalled();
    });

    it('reads the saved calendar by the checked address, not by what the page says', async () => {
      (currentPerson as jest.Mock).mockResolvedValue({ status: 'invited', email: 'me@example.com' });
      (savedNotesTable.getAll as jest.Mock).mockResolvedValue([]);
      const body = { messages: HELLO, calendar: 'saved', userId: 'you@example.com', email: 'you@example.com' };
      const lines = await readLines(await POST(chatRequest(body)));
      expect(savedNotesTable.getAll).toHaveBeenCalledWith('me@example.com');
      expect(lines[0].left).toBe(DAILY_LIMITS.person - 1);
    });

    it('is off without a key', async () => {
      delete process.env.OPENROUTER_CALENDARMAKER_API_KEY;
      expect((await POST(chatRequest({ messages: HELLO }))).status).toBe(503);
      expect(await (await GET(new NextRequest(`${SITE}/api/chat`))).json()).toEqual({ on: false, left: 0 });
    });
  });

  describe('counting', () => {
    /** Send one message, from a visitor and a network */
    async function send(visitor: string | null, network: string): Promise<Response> {
      const headers: Record<string, string> = { 'x-real-ip': network };
      if (visitor) headers.cookie = `timetwin_visitor=${visitor}`;
      const response = await POST(chatRequest({ messages: HELLO }, headers));
      await response.clone().text();
      return response;
    }
    const visitor = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

    it('gives a new visitor a cookie that scripts cannot read', async () => {
      expect((await send(null, '1.1.1.1')).headers.get('set-cookie')).toMatch(/^timetwin_visitor=.*HttpOnly/);
      expect((await send(visitor(1), '1.1.1.1')).headers.get('set-cookie')).toBeNull();
    });

    it('stops a visitor at their limit, and not the next visitor', async () => {
      for (let i = 0; i < DAILY_LIMITS.demoVisitor; i++) expect((await send(visitor(1), '1.1.1.1')).status).toBe(200);
      const stopped = await send(visitor(1), '1.1.1.1');
      expect(stopped.status).toBe(429);
      expect(await stopped.json()).toMatchObject({ left: 0, error: expect.stringContaining('your messages') });
      expect((await send(visitor(2), '1.1.1.1')).status).toBe(200);
      expect(fetchMock).toHaveBeenCalledTimes(DAILY_LIMITS.demoVisitor + 1);
    });

    it('stops a network that keeps clearing its cookie, and not other networks', async () => {
      for (let i = 0; i < DAILY_LIMITS.demoNetwork; i++) await send(null, '2.2.2.2');
      const stopped = await send(null, '2.2.2.2');
      expect(stopped.status).toBe(429);
      expect((await stopped.json()).error).toContain('resting until tomorrow');
      expect((await send(null, '3.3.3.3')).status).toBe(200);
    });

    it('stops the whole demo at its limit', async () => {
      for (let i = 0; i < DAILY_LIMITS.demoEveryone; i++) await send(null, `10.0.0.${i}`);
      expect((await send(null, '10.0.1.1')).status).toBe(429);
      expect(fetchMock).toHaveBeenCalledTimes(DAILY_LIMITS.demoEveryone);
    });

    it('tells the page how many are left', async () => {
      await send(visitor(1), '1.1.1.1');
      const request = new NextRequest(`${SITE}/api/chat?calendar=demo`, { headers: { cookie: `timetwin_visitor=${visitor(1)}` } });
      expect(await (await GET(request)).json()).toEqual({ on: true, left: DAILY_LIMITS.demoVisitor - 1 });
    });
  });
});
