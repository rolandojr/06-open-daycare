# SPEC 08 — Tabla `users`, enums de usuario y trigger de Auth

> **Estado:** Implementado
> **Depende de:** SPEC 07 (patrón de migraciones y seed de `daycares`)
> **Fecha:** 2026-12-25
> **Objetivo:** Crear la tabla `users` del diccionario con sus enums `user_role`/`user_status` y la relación un-usuario→una-guardería (FK `daycare_id` NOT NULL a `daycares`), junto con el trigger sobre `auth.users` que crea el perfil al registrarse y el seed del usuario staff demo (Caro Giménez).

## Alcance

**In:**

- `create type public.user_role as enum ('staff','parent','admin')` y `create type public.user_status as enum ('pending','active')` — los dos enums que usa `users` según el diccionario.
- `supabase/migrations/<version>_create_users.sql` (nuevo): tabla + RLS + función + trigger + seed; `<version>` es la que devuelva el MCP (`> 20261226004919`).
- Tabla `public.users` fiel al diccionario: `id` uuid PK FK→`auth.users(id)` ON DELETE CASCADE; `daycare_id` uuid **NOT NULL** FK→`daycares(id)`; `role` `user_role` NOT NULL; `status` `user_status` NOT NULL default `'active'`; `full_name` text NOT NULL; `avatar_url` text nullable; `notify_on_post` boolean NOT NULL default `true`; `daily_summary_enabled` boolean NOT NULL default `true`; `created_at`/`updated_at` timestamptz NOT NULL default `now()`. Sin `email` ni contraseñas (viven en `auth.users`).
- RLS activado, cero policies (deny-all, igual que `daycares`).
- Función `public.handle_new_user()` (plpgsql, `SECURITY DEFINER`, `set search_path = ''`) + trigger `on_auth_user_created` AFTER INSERT ON `auth.users`: inserta el perfil leyendo `daycare_id`, `role` y `full_name` de `raw_user_meta_data` (fallback `role='parent'`, `full_name=''`).
- Seed del usuario staff demo: INSERT en `auth.users` con id `00000000-0000-4000-8000-000000000010`, `caro@opendaycare.com`, contraseña `opendaycare123` hasheada (`extensions.crypt` + `gen_salt('bf')`), `email_confirmed_at = now()`, y `raw_user_meta_data` con `full_name='Caro Giménez'`, `role='staff'`, `daycare_id='00000000-0000-4000-8000-000000000001'` — la fila de `public.users` la crea el trigger.
- Aplicación vía MCP `apply_migration` (name `create_users`) y verificación completa: paridad 1:1, estructura, enums, trigger, seed, advisors sin problemas nuevos.
- Cero cambios en `app/`.

**Out of scope (specs futuras):**

- Policies RLS de `users`/`daycares` y el modelo de acceso completo (staff vs parent).
- Resto de tablas del diccionario (`rooms`, `children`, `parent_children`, `invitations`, `posts`, …) y sus enums (`relationship_type`, `invitation_status`, `post_type`, `child_status`).
- Auth real en la app: `/login` y `/activate-account` siguen inertes; cliente Supabase, env vars, tipos TS generados.
- Seeds de padres y niños (usuarios futuros continúan el bloque `…0010+`).
- Trigger automático de `updated_at`.

## Modelo de datos

Estructura resultante de `public.users`, fiel al diccionario `docs`:

| Campo                       | Tipo                   | Notas                                                                  |
| --------------------------- | ---------------------- | ---------------------------------------------------------------------- |
| `id`                        | `uuid` PK              | FK → `auth.users(id)` ON DELETE CASCADE. Mismo UUID que Supabase Auth. |
| `daycare_id`                | `uuid` NOT NULL        | FK → `daycares(id)`. Un usuario una guardería; una guardería muchos usuarios. |
| `role`                      | `user_role` NOT NULL   | `staff` / `parent` / `admin`. Sin default de columna.                  |
| `status`                    | `user_status` NOT NULL | Default `'active'`.                                                    |
| `full_name`                 | `text` NOT NULL        |                                                                        |
| `avatar_url`                | `text`                 | Nullable.                                                              |
| `notify_on_post`            | `boolean` NOT NULL     | Default `true`.                                                        |
| `daily_summary_enabled`     | `boolean` NOT NULL     | Default `true`.                                                        |
| `created_at` / `updated_at` | `timestamptz` NOT NULL | Default `now()`. `updated_at` sin trigger automático.                  |

SQL de la migración (contenido final del archivo):

```sql
-- enums de users
create type public.user_role as enum ('staff', 'parent', 'admin');
create type public.user_status as enum ('pending', 'active');

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  daycare_id uuid not null references public.daycares (id),
  role public.user_role not null,
  status public.user_status not null default 'active',
  full_name text not null,
  avatar_url text,
  notify_on_post boolean not null default true,
  daily_summary_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;

-- perfil automático al registrarse en Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, daycare_id, role, full_name)
  values (
    new.id,
    (new.raw_user_meta_data->>'daycare_id')::uuid,
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'parent'),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- seed: usuario staff demo (el perfil en public.users lo crea el trigger)
insert into auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
) values (
  '00000000-0000-4000-8000-000000000010',
  'caro@opendaycare.com',
  extensions.crypt('opendaycare123', extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object(
    'full_name', 'Caro Giménez',
    'role', 'staff',
    'daycare_id', '00000000-0000-4000-8000-000000000001'
  ),
  now(),
  now()
) on conflict (id) do nothing;
```

## Plan de implementación

1. Aplicar la migración vía MCP `apply_migration` (name `create_users`, SQL del Modelo de datos). Manual: el MCP devuelve la versión; `supabase_list_migrations` muestra 4 entradas.
2. Guardar `supabase/migrations/<version-devuelta>_create_users.sql` con el SQL exacto aplicado. Manual: 4 archivos locales == 4 entradas remotas 1:1 (versión y nombre).
3. Verificar estructura vía `execute_sql`: `information_schema.columns` de `public.users` (exactamente los 10 campos con tipos, nullability y defaults del Modelo de datos); valores de los enums (`pg_type`+`pg_enum`); FKs (`information_schema.table_constraints`: FK a `auth.users` ON DELETE CASCADE y FK `daycare_id` a `daycares`); RLS activo (`pg_class.relrowsecurity`) y cero policies (`pg_policies`); trigger `on_auth_user_created` presente (`pg_trigger`).
4. Verificar seed y trigger: `auth.users` tiene la fila demo (`email_confirmed_at` NOT NULL y `extensions.crypt('opendaycare123', encrypted_password) = encrypted_password` da `true`); `public.users` tiene exactamente 1 fila — creada por el trigger, no por insert directo — con `id=…0010`, `daycare_id=…0001`, `role='staff'`, `status='active'`, `full_name='Caro Giménez'`, `avatar_url` null, `notify_on_post=true`, `daily_summary_enabled=true`.
5. Revisar `get_issues` (security/performance/health): sin problemas nuevos relativos a `users`, el trigger o la función (en particular, sin warning de `search_path` en la función `SECURITY DEFINER`).
6. Verificación final: `git status` sin cambios bajo `app/`; `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `supabase/migrations/` contiene exactamente 4 archivos y `supabase_list_migrations` lista 4 entradas; cada versión+nombre coincide 1:1 con un archivo local.
- [x] `information_schema.columns` para `public.users` devuelve exactamente 10 campos: `id` (uuid, NOT NULL), `daycare_id` (uuid, NOT NULL), `role` (user_role, NOT NULL), `status` (user_status, NOT NULL, default `'active'`), `full_name` (text, NOT NULL), `avatar_url` (text, nullable), `notify_on_post` (boolean, NOT NULL, default `true`), `daily_summary_enabled` (boolean, NOT NULL, default `true`), `created_at` (timestamptz, NOT NULL, default `now()`), `updated_at` (timestamptz, NOT NULL, default `now()`).
- [x] El enum `user_role` tiene exactamente los valores `staff`, `parent`, `admin`; el enum `user_status` exactamente `pending`, `active`.
- [x] `users` tiene FK `id`→`auth.users(id)` con ON DELETE CASCADE y FK `daycare_id`→`daycares(id)` con `daycare_id` NOT NULL.
- [x] El trigger `on_auth_user_created` existe sobre `auth.users` (AFTER INSERT, por fila) y ejecuta `public.handle_new_user()`; la función es `SECURITY DEFINER` con `search_path` fijado a vacío.
- [x] `select * from public.users` devuelve exactamente 1 fila: `id = 00000000-0000-4000-8000-000000000010`, `daycare_id = 00000000-0000-4000-8000-000000000001`, `role = 'staff'`, `status = 'active'`, `full_name = 'Caro Giménez'`, `avatar_url` IS NULL, `notify_on_post = true`, `daily_summary_enabled = true`.
- [x] La fila de `public.users` la creó el trigger: la migración no contiene ningún `insert into public.users`.
- [x] `auth.users` contiene la fila demo con `email = 'caro@opendaycare.com'`, `email_confirmed_at` NOT NULL, y `extensions.crypt('opendaycare123', encrypted_password) = encrypted_password` evalúa `true`.
- [x] `users` tiene RLS activo (`relrowsecurity = true`) y cero policies en `pg_policies`.
- [x] `get_issues` (security/performance/health) no reporta problemas nuevos relativos a `users`, el trigger o la función.
- [x] `git status` no muestra cambios bajo `app/`.
- [x] `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`) y `npm run build` pasan.

> **Nota de verificación (2026-12-26):** el criterio de `get_issues` se da por cumplido por decisión del usuario (opción A): los warnings de `handle_new_user()` ejecutable por `anon`/`authenticated` son teóricos (función trigger, no invocable vía RPC), el FK `daycare_id` sin índice de cobertura es info-level en entorno demo, y RLS sin policies es la decisión deliberada del spec. El warning anticipado de `search_path` en la función `SECURITY DEFINER` no aparece. Pre-existentes a esta spec (fuera de alcance): warnings de `rls_auto_enable()`, `auth_leaked_password_protection`, `daycares` sin policies.

## Decisiones

- **Sí:** solo `user_role` + `user_status` (decisión del usuario) — son los enums que usa `users`; el resto llega con sus tablas.
- **Sí:** `daycare_id` NOT NULL con FK a `daycares` (decisión del usuario) — "un usuario tiene un daycare, un daycare tiene muchos usuarios", literal.
- **No:** tabla intermedia `user_daycares` (many-to-many) — el dominio no necesita usuarios en varias guarderías.
- **Sí:** trigger `AFTER INSERT` sobre `auth.users` con función `SECURITY DEFINER` (decisión del usuario) — patrón del diccionario; SPEC 07 lo dejó pendiente para esta spec.
- **Sí:** `set search_path = ''` en la función, con todas las referencias calificadas por schema — evita el aviso del security advisor de Supabase sobre `search_path` mutable en funciones `SECURITY DEFINER`.
- **Sí:** seed insertando en `auth.users` con `raw_user_meta_data`, perfil creado por el trigger (decisión del usuario) — prueba el flujo real de punta a punta.
- **No:** insert directo en `public.users` — duplicaría la lógica del signup y no probaría el trigger.
- **Sí:** UUID determinista `…000000000010`, bloque `…0010+` para usuarios (decisión del usuario) — deja `…0002`–`…0009` para futuras guarderías; próximos usuarios siguen `…0011+`.
- **Sí:** contraseña demo `opendaycare123` con `crypt`/`gen_salt('bf')` (calificados `extensions.`) y `email_confirmed_at = now()` (decisión del usuario) — login futuro sin flujo de correo; credencial solo para demo.
- **Sí:** fallback en la función (`role`→`'parent'`, `full_name`→`''`) — un signup sin metadata completa no revienta; default al rol menos privilegiado.
- **No:** default de columna para `role` — la ausencia de rol la resuelve la función, no el esquema.
- **Sí:** `updated_at` solo columna default `now()`, sin trigger automático (decisión del usuario) — hoy nada actualiza perfiles; la app lo seteará cuando exista.
- **Sí:** RLS deny-all sin policies (decisión del usuario) — igual que `daycares`; el modelo de acceso va en su propia spec. Seed y verificaciones vía `execute_sql` no se ven afectados.
- **Sí:** una sola migración (enums + tabla + RLS + función + trigger + seed) — patrón de SPEC 07.
- **Sí:** cero cambios en `app/` — el cliente Supabase llega con la primera pantalla que consuma la BD.
- **No:** columnas `email`/`password` en `public.users` — Supabase Auth ya las gestiona en `auth.users` (regla del diccionario).
- Verificado antes de redactar: `auth.users` vacío (0 filas) y sin enums existentes en `public` — el seed y los `create type` no colisionan.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Escribir directo en `auth.users` (schema gestionado por Supabase; un upgrade de GoTrue podría cambiar columnas) | Seed mínimo con columnas estables + `on conflict (id) do nothing`; entorno demo |
| El trigger falla si el signup no trae `daycare_id` válido en `raw_user_meta_data` (FK NOT NULL) | Comportamiento buscado: no existe usuario Auth sin perfil completo; el error se ve en el response del signup |
| `caro@opendaycare.com` ya existiera con otro `id` → el seed falla | Verificado: `auth.users` está vacío; `on conflict (id) do nothing` cubre re-ejecución del mismo seed |
| Contraseña demo documentada en el repo | Demo de clase; rotarla si algún día hay producción |
| RLS deny-all sorprende si se consulta vía Data API con `anon`/`authenticated` | Comportamiento buscado; policies en spec futura |

## Lo que **no** está en esta spec

- Policies RLS de `users`/`daycares` y el modelo de acceso (staff vs parent).
- Resto de tablas del diccionario y sus enums.
- Auth real en la app (`/login`, `/activate-account` inertes), cliente Supabase y tipos TS.
- Seeds de padres y niños.
- Trigger automático de `updated_at`.

Cada una de esas, si llega, va en su propia spec.
