-- Retire the Old Shared Demo
--
-- Run this after the new version is live. The demo now stays in each visitor's
-- browser, so the old shared demo no longer needs a place in the database.
-- This removes its access rules. It deletes no notes.
--
-- @author Thomas J McLeish
-- @created 2026-12-24

DROP POLICY IF EXISTS "Allow anon access to demo user data" ON public.calendar_notes;
DROP POLICY IF EXISTS "Allow anon access to demo user configs" ON public.calendar_configs;
