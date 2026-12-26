create table public.test_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  value text
);

alter table public.test_items enable row level security;
