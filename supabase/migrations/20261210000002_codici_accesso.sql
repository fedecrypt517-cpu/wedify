-- Accesso su invito (10/12/2026): con i pagamenti sospesi gli account nascono solo da un codice dato dall'amministratore.
-- Letta e scritta solo dal server con la service role, dopo il controllo is_admin (rotte /api/admin/access).
create table public.access_codes(
  email text primary key check (email = lower(email) and char_length(email) between 3 and 160),
  code text not null check (code ~ '^[A-HJKMNP-Z2-9]{6}$'),
  kind text not null check (kind in ('private','pro')),
  plan text not null check (plan in ('luxury','pro10','pro20','pro50')),
  status text not null default 'pending' check (status in ('pending','active','blocked','revoked')),
  -- Account cancellato (GDPR): sparisce anche la riga con l'email.
  user_id uuid references auth.users on delete cascade,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  activated_at timestamptz
);
alter table public.access_codes enable row level security;
revoke all on public.access_codes from anon, authenticated;

-- Il vecchio piano 'agency' dell'account amministratore diventa il pacchetto più grande.
update public.entitlements set plan = 'pro50' where plan in ('agency','studio');

-- Rollback:
-- drop table public.access_codes;
