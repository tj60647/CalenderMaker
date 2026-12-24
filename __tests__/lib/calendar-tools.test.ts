/**
 * Calendar Tools Tests
 * 
 * Tests for AI function calling tools that query the calendar.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 */

import { getDateNotes, getWeekNotes, searchByKeyword, searchCalendar } from '@/lib/tools/calendar-tools';
import { CalendarNote } from '@/types';

/** Make a note with only the parts a test cares about */
function note(id: string, date: string, notes: string, extra: Partial<CalendarNote> = {}): CalendarNote {
  return { id, date, notes, user_id: 'demo', created_at: '', updated_at: '', ...extra };
}

const NOTES = [
  note('1', '2026-03-21', 'Museum trip'),
  note('2', '2026-03-22', 'Studio visit'),
  note('3', '2026-03-24', 'Physics Lab'),
  note('4', '2026-03-24', 'Dentist', { category: 'personal' }),
  note('5', '2026-03-28', 'Final review', { summary: 'Physics wrap-up' }),
  note('6', '2026-03-29', 'Rest'),
];

/** The ids are enough to see which notes were found */
const ids = (notes: CalendarNote[]) => notes.map((found) => found.id);

describe('Calendar Tools', () => {
  it('searchCalendar includes both ends of the range', () => {
    expect(ids(searchCalendar(NOTES, '2026-03-22', '2026-03-24'))).toEqual(['2', '3', '4']);
    expect(searchCalendar(NOTES, '2026-01-01', '2026-01-02')).toEqual([]);
  });

  it.each([
    ['a Tuesday', '2026-03-24'],
    ['the Sunday it starts on', '2026-03-22'],
    ['the Saturday it ends on', '2026-03-28'],
  ])('getWeekNotes finds the Sunday to Saturday week from %s', (_name, date) => {
    const week = getWeekNotes(NOTES, date);
    expect([week.start, week.end]).toEqual(['2026-03-22', '2026-03-28']);
    expect(ids(week.notes)).toEqual(['2', '3', '4', '5']);
  });

  it('searchByKeyword looks in the text, the summary and the category, in any case', () => {
    expect(ids(searchByKeyword(NOTES, 'PHYSICS'))).toEqual(['3', '5']);
    expect(ids(searchByKeyword(NOTES, 'personal'))).toEqual(['4']);
    expect(searchByKeyword(NOTES, 'nothing like this')).toEqual([]);
  });

  it('getDateNotes finds one day', () => {
    expect(ids(getDateNotes(NOTES, '2026-03-24'))).toEqual(['3', '4']);
    expect(getDateNotes(NOTES, '2026-03-25')).toEqual([]);
  });
});
