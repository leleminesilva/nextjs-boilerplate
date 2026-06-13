-- ============================================================
-- BASE HELPER FUNCTIONS
-- Runs after 000_create_enums.sql — zero table dependencies.
-- ============================================================

-- Reusable updated_at trigger function.
-- Applied to every table that has an updated_at column.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
