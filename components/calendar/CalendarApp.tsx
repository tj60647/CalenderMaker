/**
 * Calendar App
 * 
 * The main screen: the calendar, the chat and the export buttons. The demo page
 * and the saved calendar both use it.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-08
 * @updated 2026-12-24 - Shared by the demo and saved calendars
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Alert, Box, Container, Typography, Button, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { Download, FileJson } from 'lucide-react';
import { Calendar } from '@/components/calendar/Calendar';
import { DateDetailPanel } from '@/components/calendar/DateDetailPanel';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { JSONViewer } from '@/components/calendar/JSONViewer';
import { Clock } from '@/components/common/Clock';
import { CalendarNote, ColorScheme } from '@/types';
import { signOutAction } from '@/app/actions';
import { BringDemoStrip, DemoStrip, describeAssistant, type AssistantState } from '@/components/calendar/CalendarStrip';
import { DEMO_USER_ID, repositoryFor, type CalendarKind } from '@/lib/repositories';
import { exportCalendarAsSVG, exportCalendarAsPNG } from '@/lib/export-utils';

/**
 * Default color scheme
 * 
 * This can be customized by users in a future enhancement.
 * For now, we use a simple blue-based palette.
 */
const DEFAULT_COLOR_SCHEME: ColorScheme = {
  default: '#3b82f6',
  weekend: '#e0e7ff',
  month1: '#f3f4f6',
  month2: '#fef3c7',
  outOfRange: '#f9fafb',
  specialDates: {},
  categories: {
    work: '#ef4444',
    personal: '#10b981',
    meeting: '#f59e0b',
    deadline: '#dc2626',
    event: '#8b5cf6',
  },
};

interface CalendarAppProps {
  calendar: CalendarKind;      // 'demo' or 'saved'
  email?: string;              // The signed-in person's address
  signInReady?: boolean;       // In the demo: can people sign in here?
}

/**
 * The calendar and the chat, side by side
 * 
 * The demo and the saved calendar are the same app. Only two things differ:
 * where the notes are kept, and the line that says so.
 */
export function CalendarApp({ calendar, email, signInReady = false }: CalendarAppProps) {
  const repository = repositoryFor(calendar);
  const userId = email ?? DEMO_USER_ID;

  // Selected date and notes state
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [notes, setNotes] = useState<CalendarNote[]>([]);
  const [jsonViewerOpen, setJsonViewerOpen] = useState(false);
  const [loadProblem, setLoadProblem] = useState('');
  const [assistant, setAssistant] = useState<AssistantState>('loading');
  
  // Export date range
  const [exportStartDate, setExportStartDate] = useState<string>(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1).toLocaleDateString('en-CA');
  });
  const [exportEndDate, setExportEndDate] = useState<string>(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).toLocaleDateString('en-CA');
  });

  /**
   * Load the notes, at the start and again after every change
   */
  const loadNotes = useCallback(async () => {
    try {
      setNotes(await repository.getAll(userId));
      setLoadProblem('');
    } catch (error) {
      console.error('Failed to load notes:', error);
      setLoadProblem(error instanceof Error ? error.message : 'Could not load your calendar. Please try again.');
    }
  }, [repository, userId]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  /**
   * Ask how many assistant messages are left today
   */
  useEffect(() => {
    fetch(`/api/chat?calendar=${calendar}`)
      .then((response) => response.json())
      .then((answer) => setAssistant(answer.on ? answer.left : 'off'))
      .catch(() => setAssistant('off'));
  }, [calendar]);

  /**
   * Export calendar as SVG
   */
  function handleExportSVG() {
    const startDate = new Date(exportStartDate + 'T00:00:00');
    const endDate = new Date(exportEndDate + 'T00:00:00');
    exportCalendarAsSVG(startDate, endDate, notes, DEFAULT_COLOR_SCHEME);
  }

  /**
   * Export calendar as PNG
   */
  function handleExportPNG() {
    const startDate = new Date(exportStartDate + 'T00:00:00');
    const endDate = new Date(exportEndDate + 'T00:00:00');
    exportCalendarAsPNG(startDate, endDate, notes, DEFAULT_COLOR_SCHEME);
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ minHeight: '100vh', py: 4, bgcolor: 'grey.50' }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Image
              src="/icon.svg"
              alt="AI Calendar Generator Icon"
              width={48}
              height={48}
              priority
            />
            <Box>
              <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600, mb: 0 }}>
                TimeTwin
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {email ? `Saved · ${describeAssistant(assistant)}` : 'Build a calendar by talking to it.'}
              </Typography>
            </Box>
          </Box>

          <Clock />

          {email ? (
            <Box component="form" action={signOutAction} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{email}</Typography>
              <Button type="submit" variant="outlined">Sign out</Button>
            </Box>
          ) : (
            <Button component="a" href="/" variant="outlined">Leave the demo</Button>
          )}
        </Box>

        {calendar === 'demo' ? (
          <DemoStrip assistant={assistant} signInReady={signInReady} />
        ) : (
          <BringDemoStrip onBrought={loadNotes} />
        )}
        {loadProblem && (
          <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={loadNotes}>Try again</Button>}>
            {loadProblem}
          </Alert>
        )}

        {/* Main layout: side by side on a wide screen, stacked on a small one */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3, mb: 3 }}>
          {/* Left side: Calendar section */}
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Export controls */}
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                p: 2,
                bgcolor: 'background.paper',
                borderRadius: 2,
                boxShadow: 1,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                Export Calendar:
              </Typography>

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Start Date</InputLabel>
                <Select
                  value={exportStartDate}
                  label="Start Date"
                  onChange={(e) => setExportStartDate(e.target.value)}
                >
                  {/* Generate last 3 months and next 3 months as options */}
                  {Array.from({ length: 7 }, (_, i) => {
                    const now = new Date();
                    const date = new Date(now.getFullYear(), now.getMonth() - 3 + i, 1);
                    const dateStr = date.toLocaleDateString('en-CA');
                    const label = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
                    return (
                      <MenuItem key={dateStr} value={dateStr}>
                        {label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>End Date</InputLabel>
                <Select
                  value={exportEndDate}
                  label="End Date"
                  onChange={(e) => setExportEndDate(e.target.value)}
                >
                  {Array.from({ length: 7 }, (_, i) => {
                    const now = new Date();
                    const date = new Date(now.getFullYear(), now.getMonth() - 3 + i + 1, 0);
                    const dateStr = date.toLocaleDateString('en-CA');
                    const label = date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
                    return (
                      <MenuItem key={dateStr} value={dateStr}>
                        {label}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                onClick={handleExportSVG}
                startIcon={<Download size={18} />}
                sx={{ ml: 'auto' }}
              >
                Download SVG
              </Button>

              <Button
                variant="contained"
                onClick={handleExportPNG}
                startIcon={<Download size={18} />}
              >
                Download PNG
              </Button>

              <Button
                variant="outlined"
                onClick={() => setJsonViewerOpen(true)}
                startIcon={<FileJson size={18} />}
              >
                View JSON
              </Button>
            </Box>

            {/* Calendar */}
            <Box>
              <Calendar
                userId={userId}
                onDateSelect={setSelectedDate}
                onRangeChange={(start, end) => {
                  setExportStartDate(start);
                  setExportEndDate(end);
                }}
                selectedDate={selectedDate || undefined}
                colorScheme={DEFAULT_COLOR_SCHEME}
                notes={notes}
              />
            </Box>

            {/* Date detail panel (shows when date selected) */}
            {selectedDate && (
              <Box>
                <DateDetailPanel
                  dateString={selectedDate}
                  userId={userId}
                  repository={repository}
                  onClose={() => setSelectedDate(null)}
                  onNotesChange={loadNotes}
                  colorScheme={DEFAULT_COLOR_SCHEME}
                  allNotes={notes}
                />
              </Box>
            )}
          </Box>

          {/* Right side: Chat interface */}
          <Box sx={{ width: { xs: '100%', lg: 450 }, flexShrink: 0 }}>
            <ChatInterface
              userId={userId}
              calendar={calendar}
              repository={repository}
              notes={notes}
              onCalendarUpdate={loadNotes}
              onMessagesLeft={setAssistant}
            />
          </Box>
        </Box>

        {/* JSON Viewer Dialog */}
        <JSONViewer
          open={jsonViewerOpen}
          onClose={() => setJsonViewerOpen(false)}
          notes={notes}
        />
      </Box>
    </Container>
  );
}
