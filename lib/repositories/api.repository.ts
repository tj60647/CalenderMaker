/**
 * API Repository
 * 
 * Keeps a signed-in person's notes on the server, through our own API routes.
 * It has the same interface as the localStorage repository, so the calendar and
 * the chat do not need to know which one they are using.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import type { CalendarNote } from '@/types';
import type { INotesRepository } from './base.repository';

type NewNote = Omit<CalendarNote, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

/**
 * Notes kept on the server
 * 
 * The userId arguments are part of the shared interface but are not sent. The
 * server works out who is asking from the sign-in cookie, which cannot be faked.
 */
export class ApiNotesRepository implements INotesRepository {
  /**
   * Call one of our notes routes
   * 
   * @param path - What comes after /api/notes
   * @param method - The HTTP method
   * @param body - Something to send as JSON
   * @returns The JSON answer
   * @throws {Error} With the server's own explanation when it refuses
   */
  private async call<Answer>(path: string, method = 'GET', body?: unknown): Promise<Answer> {
    const response = await fetch(`/api/notes${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const answer = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(answer.error || 'Could not reach your calendar. Please try again.');
    return answer as Answer;
  }

  /** Get every note in this person's calendar */
  async getAll(): Promise<CalendarNote[]> {
    return (await this.call<{ notes: CalendarNote[] }>('')).notes;
  }

  /** Find one note, or null */
  async getById(id: string): Promise<CalendarNote | null> {
    return (await this.getAll()).find((note) => note.id === id) ?? null;
  }

  /** Save a new note */
  async create(note: NewNote): Promise<CalendarNote> {
    return (await this.call<{ note: CalendarNote }>('', 'POST', note)).note;
  }

  /** Change some fields of a note */
  async update(id: string, updates: Partial<CalendarNote>): Promise<CalendarNote> {
    // JSON leaves out fields that are undefined, so an emptied field would keep
    // its old value. We send null, which means "clear it".
    const changes = Object.fromEntries(
      Object.entries(updates).map(([field, value]) => [field, value === undefined ? null : value])
    );
    return (await this.call<{ note: CalendarNote }>(`/${encodeURIComponent(id)}`, 'PATCH', changes)).note;
  }

  /** Delete a note */
  async delete(id: string): Promise<boolean> {
    return (await this.call<{ deleted: boolean }>(`/${encodeURIComponent(id)}`, 'DELETE')).deleted;
  }

  /** Find notes whose fields match */
  async findBy(criteria: Partial<CalendarNote>): Promise<CalendarNote[]> {
    const wanted = Object.entries(criteria) as [keyof CalendarNote, unknown][];
    return (await this.getAll()).filter((note) => wanted.every(([field, value]) => note[field] === value));
  }

  /** Find notes between two dates, both included */
  async getByDateRange(startDate: string, endDate: string): Promise<CalendarNote[]> {
    return (await this.getAll()).filter((note) => note.date >= startDate && note.date <= endDate);
  }

  /** Find notes that contain a word */
  async search(keyword: string): Promise<CalendarNote[]> {
    const wanted = keyword.toLowerCase();
    return (await this.getAll()).filter((note) =>
      Object.values(note).some((value) => typeof value === 'string' && value.toLowerCase().includes(wanted))
    );
  }

  /**
   * Add a whole demo calendar at once
   * 
   * One request saves all the notes or none, so trying again cannot leave half
   * of them there twice.
   * 
   * @param notes - The demo notes
   * @returns How many were added
   */
  async addAll(notes: CalendarNote[]): Promise<number> {
    return (await this.call<{ added: number }>('/import', 'POST', { notes })).added;
  }
}
