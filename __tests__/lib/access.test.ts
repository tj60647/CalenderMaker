/**
 * @jest-environment node
 */

/**
 * Access Tests
 * 
 * Who counts as signed in and invited.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-12-24
 */

import { withAuth } from '@workos-inc/authkit-nextjs';
import { isInvited, signInReady } from '@/lib/access/invited';
import { currentPerson } from '@/lib/access/person';

jest.mock('@workos-inc/authkit-nextjs', () => ({ withAuth: jest.fn() }), { virtual: true });

const SETTINGS = {
  WORKOS_CLIENT_ID: 'client_test',
  WORKOS_API_KEY: 'sk_test',
  WORKOS_COOKIE_PASSWORD: 'x'.repeat(32),
  NEXT_PUBLIC_WORKOS_REDIRECT_URI: 'https://twin.example/api/auth/callback',
  ALLOWED_EMAILS: 'me@example.com, Friend@Example.com',
};

/** WorkOS says this person is signed in */
const signedInAs = (email: string, emailVerified = true) =>
  (withAuth as jest.Mock).mockResolvedValue({ user: { email, emailVerified } });

describe('Access', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    Object.assign(process.env, SETTINGS);
  });

  it('knows who is on the list, in any case', () => {
    expect(isInvited('friend@example.com')).toBe(true);
    expect(isInvited(' ME@example.com ')).toBe(true);
    expect(isInvited('e@example.com')).toBe(false);
    expect(isInvited('')).toBe(false);
  });

  it.each(Object.keys(SETTINGS))('is not ready, and lets nobody in, without %s', async (name) => {
    delete process.env[name];
    signedInAs('me@example.com');
    expect(signInReady()).toBe(false);
    expect(await currentPerson()).toEqual({ status: 'signed-out' });
  });

  it('lets in an invited person, and lowercases the address', async () => {
    signedInAs('Friend@example.com');
    expect(await currentPerson()).toEqual({ status: 'invited', email: 'friend@example.com' });
  });

  it('does not let in someone off the list, or with an unchecked address', async () => {
    signedInAs('you@example.com');
    expect((await currentPerson()).status).toBe('not-invited');
    signedInAs('me@example.com', false);
    expect((await currentPerson()).status).toBe('not-invited');
  });

  it('ends access at once when someone is taken off the list', async () => {
    signedInAs('me@example.com');
    expect((await currentPerson()).status).toBe('invited');
    process.env.ALLOWED_EMAILS = 'friend@example.com';
    expect((await currentPerson()).status).toBe('not-invited');
  });
});
