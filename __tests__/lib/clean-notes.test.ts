/**
 * Clean Notes Tests
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { cleanChanges, cleanDemoNotes, cleanNewNote, MAX_DEMO_NOTES } from '@/lib/notes/clean';
import { parseAIResponse } from '@/lib/ai-actions';

const NOTE = { date: '2026-12-30', notes: 'Critique' };

describe('Clean Notes', () => {
  it('keeps good fields and drops the rest', () => {
    const input = { ...NOTE, time: '14:00', color: '#ff0000', duration: 60, category: '', id: 'x', user_id: 'y' };
    expect(cleanNewNote(input)).toEqual({ ...NOTE, time: '14:00', color: '#ff0000', duration: 60 });
    expect(cleanNewNote({ ...NOTE, time: '25:00', color: 'red;', duration: -5 })).toEqual(NOTE);
  });

  it('lets a change clear a field, but never the date or the text', () => {
    expect(cleanChanges({ time: null, date: null, notes: null })).toEqual({ time: null });
  });

  it('reads a demo calendar, up to a limit', () => {
    expect(cleanDemoNotes('nonsense')).toEqual([]);
    expect(cleanDemoNotes([null, { ...NOTE }, { ...NOTE, id: 'a' }]).map((note) => note.id)).toEqual(['a']);
    const many = Array.from({ length: MAX_DEMO_NOTES + 5 }, (_, i) => ({ ...NOTE, id: String(i) }));
    expect(cleanDemoNotes(many)).toHaveLength(MAX_DEMO_NOTES);
  });

  it('finds the JSON when a model writes words around it', () => {
    const answer = 'Sure!\n```json\n{"message":"Done","actions":[{"type":"add","date":"2026-12-30","notes":"Critique"}]}\n```';
    expect(parseAIResponse(answer)).toMatchObject({ message: 'Done', actions: [{ type: 'add' }] });
  });
});
