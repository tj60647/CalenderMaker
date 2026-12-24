# Next

Updated: 2026-12-24

## Where it stands

TimeTwin is a calendar built by talking to an AI assistant, made as a teaching tool for interaction design students. It is live at https://timetwin.aroughidea.com.

It has two ways in. Anyone can use the demo, and the calendar stays in their browser. Invited people sign in with WorkOS, and their calendar is saved. The assistant uses a free model through OpenRouter, with daily message limits.

## Next step

TJ turns on the assistant and signing in, from the local machine. The two ways in are live since 2026-12-24 (pull request #2). Until these steps are done, the demo's calendar works, the assistant is off, and the Sign in button says it is being set up.

**Turn on the assistant**

1. In Supabase, run `supabase/two_ways_in.sql` in the SQL Editor of the database TimeTwin uses (`supabase/MIGRATION_GUIDE.md` calls it `ai-leads-db`). It only adds new tables.
2. In OpenRouter, switch TimeTwin's key back on.
3. If the demo still says the assistant is off, check that `OPENROUTER_CALENDARMAKER_API_KEY` in Vercel is that same key.
4. Send it a message or two. This is the first real try of the free model, so look for slow or wrong answers.

**Turn on signing in**

1. In WorkOS, make an application for TimeTwin with these addresses:
   - Redirect: `https://timetwin.aroughidea.com/api/auth/callback`
   - Sign-out: `https://timetwin.aroughidea.com/`
2. In Vercel, add these five settings, then redeploy:
   - `WORKOS_CLIENT_ID`
   - `WORKOS_API_KEY`
   - `WORKOS_COOKIE_PASSWORD` (32 or more random characters)
   - `NEXT_PUBLIC_WORKOS_REDIRECT_URI` (the redirect address above)
   - `ALLOWED_EMAILS` (the people invited, separated by commas)

**Close the old demo**

1. In Supabase, run `supabase/retire_old_demo.sql`. It removes the old shared demo's access and deletes no notes. It can run now.

Then check all of it on the live site.

## After that

- Try the free model on the whole evaluation set: `npx promptfoo eval -c evals/promptfoo.yaml`. If it is not good enough, change `model` in `lib/agent-config.ts`.
- Remove the old settings `NEXTAUTH_SECRET` and `NEXTAUTH_URL` from Vercel.
- Use the name TimeTwin in the package, the README's title and the repository.
- Then Phase 1.3 of `ROADMAP.md`. The tests and type check pass; lint still reports older problems.

## Blocked or waiting

- The assistant and signing in wait for TJ's steps above.

## Open questions

- Are the daily limits right: 12 messages for a demo visitor, 60 for someone signed in, 150 for the whole demo?
- Is it still used with students?
