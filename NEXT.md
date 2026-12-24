# Next

Updated: 2026-12-24

## Where it stands

TimeTwin is a calendar built by talking to an AI assistant, made as a teaching tool for interaction design students. It is live at https://timetwin.aroughidea.com.

It has two ways in. Anyone can use the demo, and the calendar stays in their browser. Invited people sign in with WorkOS, and their calendar is saved. The assistant uses a free model through OpenRouter, with daily message limits.

## Next step

Turn on what the two ways in need. Until then the demo's calendar works, the assistant is off, and the Sign in button says it is being set up.

1. In Supabase, run `supabase/two_ways_in.sql`. It only adds new tables.
2. In OpenRouter, switch the assistant's key back on.
3. In WorkOS, make an application for TimeTwin. Its redirect address is `https://timetwin.aroughidea.com/api/auth/callback`, and its sign-out address is `https://timetwin.aroughidea.com/`.
4. In Vercel, add the five sign-in settings listed in the README, then redeploy.
5. When the new version is live, run `supabase/retire_old_demo.sql`.

## After that

- Try the free model with real requests: `npx promptfoo eval -c evals/promptfoo.yaml`. It has not been tried yet, only a stand-in has. If it is not good enough, change `model` in `lib/agent-config.ts`.
- Remove the old settings `NEXTAUTH_SECRET` and `NEXTAUTH_URL` from Vercel.
- Use the name TimeTwin in the package, the README's title and the repository.
- Then Phase 1.3 of `ROADMAP.md`. The tests and type check pass; lint still reports older problems.

## Blocked or waiting

- Signing in waits for steps 3 and 4 above.

## Open questions

- Do the older accounts, or notes in the old `calendar_notes` table, hold anything to keep? Nothing there was changed or moved.
- Are the daily limits right: 12 messages for a demo visitor, 60 for someone signed in, 150 for the whole demo?
- Is it still used with students?
