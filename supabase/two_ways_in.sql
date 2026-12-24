-- Two Ways In: saved calendars and message counts
--
-- Run this once in the Supabase SQL Editor. It only adds new things. The older
-- calendar_notes table and everything in it stay as they are.
--
-- @author Thomas J McLeish
-- @created 2026-12-24

-- 1. Saved calendars
-- user_id is the email address a person signs in with, always in lowercase.
CREATE TABLE IF NOT EXISTS public.cm_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  notes TEXT NOT NULL,
  summary TEXT,
  category TEXT,
  color TEXT,
  time TEXT,
  duration INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS cm_notes_user_date ON public.cm_notes (user_id, date);

-- 2. How many assistant messages were sent today
-- counted_for is a scrambled code, never an address or an IP number.
CREATE TABLE IF NOT EXISTS public.cm_usage (
  day DATE NOT NULL,
  counted_for TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, counted_for)
);

-- 3. Count one message, if every limit allows it
-- p_counts looks like [{"for": "visitor:ab12", "limit": 12}, ...]
-- It answers with the number of the limit that was reached, or 0 when the
-- message was counted.
CREATE OR REPLACE FUNCTION public.cm_take_message(p_counts JSONB)
RETURNS INTEGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  today DATE := (NOW() AT TIME ZONE 'utc')::DATE;
  item RECORD;
  reached INTEGER := 0;
BEGIN
  DELETE FROM public.cm_usage WHERE day < today - 7;

  INSERT INTO public.cm_usage (day, counted_for)
  SELECT today, entry->>'for' FROM jsonb_array_elements(p_counts) AS entry
  ORDER BY entry->>'for'
  ON CONFLICT DO NOTHING;

  -- FOR UPDATE makes a second message wait here until this one is counted, so
  -- two messages at the same moment cannot both take the last place. Always
  -- locking in the same order means they can never wait for each other.
  FOR item IN
    SELECT counts.used, wanted.position, wanted.max_messages
    FROM public.cm_usage AS counts
    JOIN (
      SELECT entry->>'for' AS counted_for, (entry->>'limit')::INTEGER AS max_messages, position::INTEGER
      FROM jsonb_array_elements(p_counts) WITH ORDINALITY AS list(entry, position)
    ) AS wanted USING (counted_for)
    WHERE counts.day = today
    ORDER BY counts.counted_for
    FOR UPDATE OF counts
  LOOP
    IF item.used >= item.max_messages AND (reached = 0 OR item.position < reached) THEN
      reached := item.position;
    END IF;
  END LOOP;

  IF reached = 0 THEN
    UPDATE public.cm_usage SET used = used + 1
    WHERE day = today AND counted_for IN (SELECT entry->>'for' FROM jsonb_array_elements(p_counts) AS entry);
  END IF;

  RETURN reached;
END;
$$;

-- 4. Only our own server may use any of this
-- Row Level Security with no policies means "nobody", and the server's service
-- role is the one exception.
ALTER TABLE public.cm_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cm_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cm_notes, public.cm_usage FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cm_take_message(JSONB) FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.cm_notes, public.cm_usage TO service_role;
GRANT EXECUTE ON FUNCTION public.cm_take_message(JSONB) TO service_role;
