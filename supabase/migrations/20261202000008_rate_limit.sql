-- Limite di tentativi condiviso tra le istanze serverless (login, registrazione, recupero, RSVP).
-- Contatore a finestra fissa, atomico con upsert; le chiavi arrivano già hashate (sha256) dal server.
-- Rollback: supabase/rollback/20261202000008_rate_limit.down.sql
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits integer not null default 1
);
alter table public.rate_limits enable row level security;   -- nessuna policy: solo la funzione sotto la tocca
revoke all on public.rate_limits from public, anon, authenticated;

create or replace function public.rate_hit(p_key text, p_max integer, p_window_seconds integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if p_key is null or length(p_key) > 128 or p_max < 1 or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'rate_hit: argomenti non validi' using errcode = '22023';
  end if;
  insert into public.rate_limits as r (key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end
  returning hits into n;
  -- Pulizia occasionale delle finestre scadute (al massimo un giorno).
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;
  return n <= p_max;
end $$;
revoke execute on function public.rate_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_hit(text, integer, integer) to service_role;
