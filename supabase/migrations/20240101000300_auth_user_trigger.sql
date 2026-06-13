-- ============================================================
-- AUTH → USUARIOS TRIGGER
--
-- Handles two creation flows:
--   1. seed / programmatic (createUser):
--        empresa_id + cargo → raw_app_meta_data
--        nome               → raw_user_meta_data
--
--   2. invite flow (inviteUserByEmail):
--        empresa_id + cargo + nome → raw_user_meta_data
--        (inviteUserByEmail has no app_metadata param)
--
-- COALESCE checks app_meta first, falls back to user_meta,
-- so both flows work with the same trigger.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.usuarios (
    id,
    empresa_id,
    nome,
    email,
    cargo,
    ativo
  )
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_app_meta_data  ->> 'empresa_id',
      NEW.raw_user_meta_data ->> 'empresa_id'
    )::uuid,
    COALESCE(
      NEW.raw_user_meta_data ->> 'nome',
      split_part(NEW.email, '@', 1)
    ),
    NEW.email,
    COALESCE(
      NEW.raw_app_meta_data  ->> 'cargo',
      NEW.raw_user_meta_data ->> 'cargo',
      'vendedor'
    )::public.cargo_enum,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
