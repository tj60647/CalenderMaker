/**
 * Calendar Tools for AI Function Calling
 * 
 * These tools enable the AI to query the calendar before making decisions.
 * Each tool looks through a list of notes. The list comes from the database for
 * someone who is signed in, and from the visitor's browser in the demo.
 * 
 * The AI calls these tools to:
 * - Check for scheduling conflicts
 * - Understand what events exist in a date range
 * - Search notes by keyword
 * - Get details for a specific date
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 */

import { CalendarNote } from '@/types';

/**
 * Calculate the Sunday-Saturday week containing a date
 * 
 * Process:
 * 1. Find the Sunday before (or on) the target date
 * 2. Find the Saturday after (or on) the target date
 * 3. Return both as ISO date strings
 * 
 * Example: "2026-03-24" (Tuesday) returns:
 * - start: "2026-03-22" (Sunday)
 * - end: "2026-03-28" (Saturday)
 * 
 * @param dateStr - ISO date string (YYYY-MM-DD)
 * @returns Object with start (Sunday) and end (Saturday) ISO dates
 */
function getWeekBoundaries(dateStr: string): { start: string; end: string } {
  const date = new Date(dateStr + 'T00:00:00');
  
  // getDay() returns 0 (Sunday) to 6 (Saturday)
  const dayOfWeek = date.getDay();
  
  // Calculate Sunday of this week
  // If date is already Sunday, dayOfWeek = 0, so we subtract 0 days
  const sunday = new Date(date);
  sunday.setDate(date.getDate() - dayOfWeek);
  
  // Calculate Saturday of this week
  // Saturday is 6 days after Sunday
  const saturday = new Date(sunday);
  saturday.setDate(sunday.getDate() + 6);
  
  return {
    start: sunday.toISOString().split('T')[0],
    end: saturday.toISOString().split('T')[0]
  };
}

/**
 * Search calendar for notes matching criteria
 * 
 * The AI uses this to check for existing events before taking action.
 * For example: "Is there anything scheduled on March 24?"
 * 
 * @param notes - Every note in the calendar
 * @param startDate - Start of date range (ISO: YYYY-MM-DD)
 * @param endDate - End of date range (ISO: YYYY-MM-DD)
 * @returns Array of notes in the date range
 */
export function searchCalendar(notes: CalendarNote[], startDate: string, endDate: string): CalendarNote[] {
  // Dates written YYYY-MM-DD sort correctly as plain text
  return notes.filter(note => note.date >= startDate && note.date <= endDate);
}

/**
 * Get all notes for a calendar week (Sunday-Saturday)
 * 
 * The AI uses this to understand "week" in human terms.
 * When user says "week of March 24", we find Sun-Sat containing that date.
 * 
 * @param notes - Every note in the calendar
 * @param dateInWeek - Any date in the desired week (ISO: YYYY-MM-DD)
 * @returns Object with week boundaries and all notes in that week
 */
export function getWeekNotes(
  notes: CalendarNote[],
  dateInWeek: string
): { start: string; end: string; notes: CalendarNote[] } {
  const { start, end } = getWeekBoundaries(dateInWeek);
  return { start, end, notes: searchCalendar(notes, start, end) };
}

/**
 * Search notes by keyword
 * 
 * The AI uses this to find notes containing specific text.
 * For example: "Show me all notes about 'Physics class'"
 * 
 * @param notes - Every note in the calendar
 * @param keyword - Text to search for (case-insensitive)
 * @returns Array of notes containing the keyword
 */
export function searchByKeyword(notes: CalendarNote[], keyword: string): CalendarNote[] {
  const wanted = keyword.toLowerCase();
  return notes.filter(note =>
    [note.notes, note.summary, note.category].some(text => text?.toLowerCase().includes(wanted))
  );
}

/**
 * Get all notes for a specific date
 * 
 * The AI uses this to check what's scheduled on a particular day.
 * For example: "What do I have on March 24?"
 * 
 * @param notes - Every note in the calendar
 * @param date - ISO date string (YYYY-MM-DD)
 * @returns Array of notes on that date
 */
export function getDateNotes(notes: CalendarNote[], date: string): CalendarNote[] {
  return notes.filter(note => note.date === date);
}
