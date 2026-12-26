create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

alter table public.daycares enable row level security;

insert into public.daycares (id, name) values (
  '00000000-0000-4000-8000-000000000001',
  'Guardería Sala Soles'
) on conflict (id) do nothing;
