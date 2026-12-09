-- Progettazione: elenco dei template in bozza (creati dall'admin) e delle bozze di codice approvate.
alter table public.site_settings drop constraint if exists site_settings_key_check;
alter table public.site_settings add constraint site_settings_key_check
  check (key in ('bestseller','homeVideo','hidden','featured','order','drafts','approved'));
-- rollback: delete from public.site_settings where key in ('drafts','approved'); poi ripristinare il check con le 5 chiavi originali.
