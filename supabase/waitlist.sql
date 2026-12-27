-- techne waitlist. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Create the project in an EU region (Frankfurt, eu-central-1).

create table if not exists public.waitlist (
  id          bigint generated always as identity primary key,
  email       text not null unique
              check (length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  consent     boolean not null default false,
  source      text check (length(source) <= 200),
  lang        text check (length(lang) <= 12),
  created_at  timestamptz not null default now()
);

-- Lock the table: the website may only ADD a row with consent. Nobody can read, change or delete through the public key.
alter table public.waitlist enable row level security;

drop policy if exists "website can join" on public.waitlist;
create policy "website can join" on public.waitlist
  for insert to anon
  with check (consent = true);

-- You read the list yourself in Supabase: Table Editor > waitlist (or export it as CSV there).
