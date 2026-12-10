-- Execute este SQL uma única vez no Supabase > SQL Editor.
-- Corrige o erro "permission denied for sequence gifts_id_seq"
-- e garante as permissões usadas pelas rotas do convite.

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gifts TO service_role;
GRANT USAGE, SELECT, UPDATE ON SEQUENCE public.gifts_id_seq TO service_role;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO service_role;
