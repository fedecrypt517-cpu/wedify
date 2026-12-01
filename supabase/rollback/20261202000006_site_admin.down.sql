-- Rollback della migrazione 20261202000006_site_admin: il catalogo torna ai valori di codice.
drop table if exists public.site_templates;
drop table if exists public.site_settings;
