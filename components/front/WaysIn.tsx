/**
 * Ways In
 * 
 * The front page. It has two doors, and each one says what is behind it:
 * the demo, for anyone, and signing in, for people who are invited.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { Box, Button, Typography } from '@mui/material';
import { signOutAction } from '@/app/actions';
import { CalendarPicture } from './CalendarPicture';

interface WaysInProps {
  signInReady: boolean;        // false when this copy of the site has no sign-in settings
  notInvitedEmail?: string;    // Set when someone signed in but is not on the list
  signInFailed?: boolean;      // true when WorkOS sent the person back with a problem
}

/** The look both buttons share */
const BUTTON = {
  mt: 2,
  mb: 0.75,
  minHeight: 46,
  fontSize: 16,
  fontWeight: 600,
  borderRadius: '5px',
  border: '1px solid var(--ink)',
  boxShadow: 'none',
  '&:hover': { boxShadow: 'none', opacity: 0.85 },
  '&:focus-visible': { outline: '3px solid var(--ink)', outlineOffset: '3px' },
};

/** The small line under each button */
const HINT = { fontSize: 14, color: 'var(--quiet)', textWrap: 'balance' };

/**
 * Front page component
 * 
 * The links are plain <a> links, not Next.js <Link>s: Next.js loads linked pages
 * early, and /api/auth/start must run only when someone chooses it.
 */
export function WaysIn({ signInReady, notInvitedEmail, signInFailed }: WaysInProps) {
  return (
    <Box
      component="main"
      sx={{
        // light-dark() picks the first color in light mode and the second in dark
        colorScheme: 'light dark',
        '--ink': 'light-dark(#141716, #e9ecea)',
        '--paper': 'light-dark(#ffffff, #181b1a)',
        '--quiet': 'light-dark(#545b58, #a9b0ad)',
        '--rule': 'light-dark(#d5d9d7, #3a403e)',
        '--happening': '#e8590c',
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        bgcolor: 'light-dark(#e6e9e7, #0c0e0d)',
        color: 'var(--ink)',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 400,
          p: { xs: 3, sm: 4 },
          pb: { xs: 1, sm: 1 },
          textAlign: 'center',
          bgcolor: 'var(--paper)',
          border: '1px solid var(--rule)',
          borderRadius: '8px',
          '& > svg': { display: 'block', maxWidth: '100%', height: 'auto', mx: 'auto', mb: 1.5 },
        }}
      >
        <CalendarPicture />
        <Typography component="h1" sx={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15 }}>
          TimeTwin
        </Typography>
        <Typography sx={{ mt: 0.75 }}>Build a calendar by talking to it.</Typography>

        <Button
          component="a"
          href="/demo"
          fullWidth
          sx={{ ...BUTTON, bgcolor: 'var(--ink)', color: 'var(--paper)' }}
        >
          Try the demo
        </Button>
        <Typography sx={HINT}>No sign-in. Your calendar stays in this browser.</Typography>

        <Box sx={{ mt: 2.5, borderTop: '1px solid var(--rule)' }}>
          {notInvitedEmail ? (
            <NotInvited email={notInvitedEmail} />
          ) : (
            <>
              {signInFailed && (
                <Typography role="alert" sx={{ mt: 2, fontSize: 14, fontWeight: 600 }}>
                  Signing in did not work. Please try again.
                </Typography>
              )}
              <Button
                component="a"
                // A link with no address cannot be followed, so it is truly off
                href={signInReady ? '/api/auth/start' : undefined}
                disabled={!signInReady}
                fullWidth
                sx={{
                  ...BUTTON,
                  color: 'var(--ink)',
                  '&.Mui-disabled': { color: 'var(--quiet)', borderColor: 'var(--rule)' },
                }}
              >
                Sign in
              </Button>
              <Typography sx={HINT}>
                {signInReady
                  ? 'For invited people. Your calendar is saved, on any device.'
                  : 'Sign-in is being set up. The demo is open.'}
              </Typography>
            </>
          )}
        </Box>

        <MakerFoot />
      </Box>
    </Box>
  );
}

/**
 * Shown when someone signed in with an address that is not on the list
 * 
 * We name the address, because the usual reason is using a different one.
 */
function NotInvited({ email }: { email: string }) {
  return (
    <form action={signOutAction}>
      <Typography role="status" sx={{ mt: 2, fontSize: 14, overflowWrap: 'anywhere' }}>
        <strong>{email}</strong> is not on the invited list. You can still use the demo.
      </Typography>
      <Button type="submit" fullWidth sx={{ ...BUTTON, color: 'var(--ink)' }}>
        Use another address
      </Button>
    </form>
  );
}

/** Who made this, small and quiet at the bottom of the card */
function MakerFoot() {
  return (
    <Box
      component="a"
      href="https://aroughidea.com/"
      sx={{
        mt: 2.25,
        minHeight: 44,
        display: 'flex',
        gap: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderTop: '1px solid var(--rule)',
        fontSize: 13,
        fontWeight: 600,
        color: 'var(--quiet)',
        '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: '-4px' },
      }}
    >
      <svg viewBox="0 0 64 64" width="16" height="16" aria-hidden="true">
        <rect x="3" y="3" width="58" height="58" fill="var(--paper)" stroke="currentColor" strokeWidth="4" />
        <path fill="currentColor" d="M14 48L32 12L50 48H42L32 28L22 48H14Z" />
        <rect fill="currentColor" x="28" y="31" width="8" height="17" />
      </svg>
      A Rough Idea
    </Box>
  );
}
