/**
 * Chat API Route
 * 
 * Handles AI conversation via OpenRouter API with function calling.
 * The AI can call tools to check the calendar before making decisions.
 * 
 * Demo visitors send their calendar along, because it lives in their browser.
 * For signed-in people, the server reads the saved calendar itself.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 * @updated 2026-12-24 - Two ways in, with message limits
 */

import { NextResponse, type NextRequest } from 'next/server';
import { currentPerson } from '@/lib/access/person';
import { isSameOrigin } from '@/lib/access/same-origin';
import { AGENT_CONFIG } from '@/lib/agent-config';
import { ModelError, runAgent, type ChatMessage } from '@/lib/chat-agent';
import { cleanDemoNotes } from '@/lib/notes/clean';
import { savedNotesTable } from '@/lib/repositories/supabase.repository';
import { getDateNotes, getWeekNotes, searchByKeyword, searchCalendar } from '@/lib/tools/calendar-tools';
import { canCount, messagesLeft, takeMessage, type Sender } from '@/lib/usage/counter';
import { recognizeVisitor } from '@/lib/usage/visitor';
import type { CalendarNote } from '@/types';

/** Let the assistant work for up to two minutes. Free models can be slow. */
export const maxDuration = 120;

/** The most recent messages we pass on, and how much text they may hold */
const MAX_MESSAGES = 20;
const MAX_CHARACTERS = 60_000;

/** Someone who may use the assistant, or the reason they may not */
type SenderResult = { sender: Sender; setCookie: string | null } | { error: string; status: number };

/**
 * Work out who is sending the message
 * 
 * @param request - The incoming request
 * @param calendar - 'saved' for a signed-in person's calendar, anything else is the demo
 * @returns The sender, or a refusal
 */
async function findSender(request: NextRequest, calendar: unknown): Promise<SenderResult> {
  if (calendar === 'saved') {
    const person = await currentPerson();
    if (person.status !== 'invited') return { error: 'Please sign in again.', status: 401 };
    return { sender: { kind: 'saved', email: person.email }, setCookie: null };
  }
  const visitor = recognizeVisitor(request);
  return {
    sender: { kind: 'demo', visitor: visitor.id, network: visitor.network },
    setCookie: visitor.setCookie,
  };
}

/** Is the assistant switched on? It needs a key, and a way to count messages. */
function assistantIsOn(): boolean {
  return !!process.env.OPENROUTER_CALENDARMAKER_API_KEY && canCount();
}

/**
 * Keep only real chat messages
 * 
 * A visitor could send a message marked "system" to give the model new
 * instructions, so only the two roles from the chat window get through.
 * 
 * @param input - Anything at all
 * @returns The latest messages, or null when there are none or too much text
 */
function cleanMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input)) return null;
  const messages = input.slice(-MAX_MESSAGES).flatMap((item): ChatMessage[] => {
    const isChat = item?.role === 'user' || item?.role === 'assistant';
    return isChat && typeof item.content === 'string' ? [{ role: item.role, content: item.content }] : [];
  });
  const characters = messages.reduce((total, message) => total + message.content.length, 0);
  return messages.length > 0 && characters <= MAX_CHARACTERS ? messages : null;
}

/**
 * Run one of the assistant's tools
 * 
 * @param name - The tool the model asked for
 * @param args - What the model wants to know
 * @param notes - Every note in the calendar
 * @returns The result as JSON text, because models read text
 */
function runTool(name: string, args: Record<string, unknown>, notes: CalendarNote[]): string {
  try {
    switch (name) {
      case 'search_calendar':
        return JSON.stringify({ notes: searchCalendar(notes, String(args.startDate), String(args.endDate)) });
      case 'get_week_notes':
        return JSON.stringify(getWeekNotes(notes, String(args.dateInWeek)));
      case 'search_by_keyword':
        return JSON.stringify({ notes: searchByKeyword(notes, String(args.keyword)) });
      case 'get_date_notes':
        return JSON.stringify({ notes: getDateNotes(notes, String(args.date)) });
      default:
        return JSON.stringify({ error: `Unknown tool: ${name}` });
    }
  } catch (error) {
    // Tell the model, so it can try again with a better date
    return JSON.stringify({ error: `Tool failed: ${error instanceof Error ? error.message : 'Unknown error'}` });
  }
}

/**
 * Turn a problem into a sentence for the person
 * 
 * @param error - What went wrong
 */
function explain(error: unknown): string {
  if (error instanceof ModelError && error.status === 429) {
    return 'The free assistant is busy right now. Try again in a minute.';
  }
  return 'The assistant could not answer. Try again in a minute. Your calendar still works.';
}

/**
 * GET /api/chat
 * 
 * Tells the page whether the assistant is on, and how many messages are left.
 */
export async function GET(request: NextRequest) {
  try {
    if (!assistantIsOn()) return NextResponse.json({ on: false, left: 0 });
    const found = await findSender(request, request.nextUrl.searchParams.get('calendar'));
    if ('error' in found) return NextResponse.json({ error: found.error }, { status: found.status });
    return NextResponse.json({ on: true, left: await messagesLeft(found.sender) });
  } catch (error) {
    console.error('[Chat] Could not read the message count:', error);
    return NextResponse.json({ on: false, left: 0 });
  }
}

/**
 * POST /api/chat
 * 
 * Sends the conversation to the model. The answer is a stream of JSON lines, so
 * the page can show what the assistant is doing while it works.
 * 
 * @param request - messages, calendar ('demo' or 'saved'), clientTime, and the notes in a demo
 */
export async function POST(request: NextRequest) {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ error: 'This request did not come from TimeTwin.' }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const messages = cleanMessages(body?.messages);
    if (!messages) {
      return NextResponse.json({ error: 'That message is empty or too long.' }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_CALENDARMAKER_API_KEY;
    if (!apiKey || !assistantIsOn()) {
      return NextResponse.json({ error: 'The assistant is off right now. Your calendar still works.' }, { status: 503 });
    }

    const found = await findSender(request, body.calendar);
    if ('error' in found) return NextResponse.json({ error: found.error }, { status: found.status });
    const { sender, setCookie } = found;

    // Read the calendar before counting, so a database problem costs no message
    const notes = sender.kind === 'saved' ? await savedNotesTable.getAll(sender.email) : cleanDemoNotes(body.notes);

    const taken = await takeMessage(sender);
    if (!taken.allowed) {
      const error = taken.sharedLimitReached
        ? 'The demo assistant is resting until tomorrow. Your calendar still works.'
        : 'You have used your messages for today. Your calendar still works.';
      return NextResponse.json({ error, left: taken.left }, { status: 429 });
    }

    // The visitor's own clock, on one short line so it cannot carry instructions
    const clientTime = String(body.clientTime || new Date().toISOString()).replace(/\s+/g, ' ').slice(0, 100);
    const systemPrompt = `${AGENT_CONFIG.baseSystemPrompt}\n\nCURRENT TIME FOR USER: ${clientTime} (Use this as "now" or "today")`;

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        /** Send one JSON line to the page. It fails when the person has left. */
        const send = (line: Record<string, unknown>) => {
          try {
            controller.enqueue(encoder.encode(JSON.stringify(line) + '\n'));
          } catch {
            // Nobody is listening any more, so there is nothing to do
          }
        };

        send({ type: 'left', left: taken.left });
        try {
          const result = await runAgent({
            messages,
            apiKey,
            model: AGENT_CONFIG.model,
            systemPrompt,
            requestId,
            toolExecutor: async (name, args) => runTool(name, args, notes),
            onProgress: (status) => send({ type: 'status', content: status }),
          });
          send({ type: 'result', content: result.message });
        } catch (error) {
          console.error(`[${requestId}] The assistant failed:`, error);
          send({ type: 'error', error: explain(error) });
        }
        try {
          controller.close();
        } catch {
          // Already closed, because the person has left
        }
      },
    });

    const headers = new Headers({ 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' });
    if (setCookie) headers.set('Set-Cookie', setCookie);
    return new Response(stream, { headers });
  } catch (error) {
    console.error(`[${requestId}] Error:`, error);
    return NextResponse.json({ error: explain(error) }, { status: 500 });
  }
}
