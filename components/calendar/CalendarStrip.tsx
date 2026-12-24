/**
 * Calendar Strip
 * 
 * One line above the calendar. In the demo it says where the calendar is kept
 * and how to keep it. After signing in it can offer to bring the demo along.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Box, Button, Typography } from '@mui/material';
import type { CalendarNote } from '@/types';
import { bringDemoNotes, declineDemoNotes, demoNotesToBring } from '@/lib/repositories/demo-hand-over';

/** The assistant's state: still loading, off, or on with some messages left */
export type AssistantState = 'loading' | 'off' | number;

/** The box both strips share: words on the left, choices on the right */
function Strip({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <Box
      role="status"
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        columnGap: 2,
        px: 2,
        py: 0.5,
        mb: 2,
        minHeight: 48,
        bgcolor: 'grey.200',
        borderRadius: 1,
      }}
    >
      <Typography variant="body2" component="div">{children}</Typography>
      {actions && <Box sx={{ display: 'flex', gap: 1 }}>{actions}</Box>}
    </Box>
  );
}

/**
 * Say how many messages are left
 * 
 * @param assistant - The assistant's state
 * @returns A short sentence, or nothing while we do not know yet
 */
export function describeAssistant(assistant: AssistantState): string {
  if (assistant === 'loading') return '';
  if (assistant === 'off') return 'The assistant is off right now.';
  return `${assistant} assistant ${assistant === 1 ? 'message' : 'messages'} left today.`;
}

/** The strip in the demo. It is also the way to the second door. */
export function DemoStrip({ assistant, signInReady }: { assistant: AssistantState; signInReady: boolean }) {
  return (
    <Strip
      actions={
        signInReady && (
          <Button component="a" href="/api/auth/start" size="small" sx={{ fontWeight: 600 }}>
            Sign in to save it
          </Button>
        )
      }
    >
      <strong>Demo.</strong> Kept in this browser only. {describeAssistant(assistant)}
    </Strip>
  );
}

/**
 * The offer to bring the demo calendar along
 * 
 * It shows only when this browser has demo notes and nobody said no before.
 */
export function BringDemoStrip({ onBrought }: { onBrought: () => void }) {
  const [notes, setNotes] = useState<CalendarNote[]>([]);
  const [isBringing, setIsBringing] = useState(false);
  const [problem, setProblem] = useState('');

  // The browser's storage does not exist on the server, so look after loading
  useEffect(() => {
    demoNotesToBring().then(setNotes);
  }, []);

  if (notes.length === 0) return null;

  /** Move the notes, then refresh the calendar */
  async function handleBring() {
    setIsBringing(true);
    setProblem('');
    try {
      await bringDemoNotes(notes);
      setNotes([]);
      onBrought();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'That did not work. Please try again.');
    } finally {
      setIsBringing(false);
    }
  }

  /** Remember the no, and hide the strip */
  function handleDecline() {
    declineDemoNotes();
    setNotes([]);
  }

  return (
    <Strip
      actions={
        <>
          <Button size="small" onClick={handleBring} disabled={isBringing} sx={{ fontWeight: 600 }}>
            {isBringing ? 'Bringing it…' : 'Bring it'}
          </Button>
          <Button size="small" onClick={handleDecline} disabled={isBringing}>
            Start empty
          </Button>
        </>
      }
    >
      Bring your demo calendar with you? It has {notes.length} {notes.length === 1 ? 'note' : 'notes'}. {problem}
    </Strip>
  );
}
