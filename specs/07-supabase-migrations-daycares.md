# SPEC 07 — Patrón de migraciones Supabase y tabla `daycares`

> **Estado:** Implemented
> **Depende de:** Ninguna (primer spec de BD)
> **Fecha:** 2026-12-25
> **Objetivo:** Establecer el patrón de migraciones de Supabase para el proyecto remoto (archivos versionados en `supabase/migrations/` aplicados vía MCP `apply_migration`) y crear con él la primera tabla `daycares` del diccionario `docs` (opendaycare-database-schema.md), con seed de la guardería demo y RLS activado.

## Alcance

**In:**

- `supabase/migrations/20261225234254_create_test_items_table.sql` (nuevo): espejo exacto de la entrada homónima del historial remoto, con los statements literales ya registrados en `supabase_migrations.schema_migrations`.
- `supabase/migrations/20261225234607_drop_test_items_table.sql` (nuevo): espejo exacto de la entrada homónima.
- `supabase/migrations/<version>_create_daycares.sql` (nuevo): `create table` + RLS + seed (SQL completo en Modelo de datos); `<version>` es la que devuelva el MCP al aplicar (formato `YYYYMMDDHHMMSS`, > `20261225234607`).
- Aplicación de la migración al proyecto remoto `azbsthhmkpltdwmhzudb` vía MCP `apply_migration` (name `create_daycares`).
- Sección "Migraciones (Supabase)" en `AGENTS.md` (modificar): flujo archivo → `apply_migration` → paridad de historial → advisors, más las reglas de naming y espejo.
- Verificación: paridad historial local/remoto 1:1; estructura exacta de `daycares`; fila seed presente; RLS activo sin policies; advisors sin problemas nuevos.
- Cero cambios en `app/`: sin `@supabase/supabase-js`, sin cliente, sin env vars.

**Out of scope (specs futuras):**

- Policies RLS de `daycares` (llegan con `users`/roles).
- Resto de las tablas del diccionario (`users`, `rooms`, `children`, `parent_children`, `invitations`, `posts`, `post_children`, `post_photos`, `reactions`, `comments`, `daily_summaries`, `devices`) y sus seeds.
- Seed de salas ("Soles") y datos demo adicionales.
- Cliente Supabase en la app: `@supabase/supabase-js`, env vars, tipos TypeScript generados.
- Supabase CLI local (`config.toml`, `supabase link`, `db push`, stack local, declarative schemas).
- Auth: trigger sobre `auth.users` (pertenece a la spec de `users`).

## Modelo de datos

Estructura resultante de `public.daycares`, fiel al diccionario `docs`:

| Campo        | Tipo          | Notas                       |
| ------------ | ------------- | --------------------------- |
| `id`         | `uuid` PK     | default `gen_random_uuid()` |
| `name`       | `text`        | NOT NULL                    |
| `created_at` | `timestamptz` | NOT NULL default `now()`    |

SQL de las tres migraciones (contenido final de los archivos):

```sql
-- supabase/migrations/20261225234254_create_test_items_table.sql (espejo del remoto)
create table public.test_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  value text
);

alter table public.test_items enable row level security;
```

```sql
-- supabase/migrations/20261225234607_drop_test_items_table.sql (espejo del remoto)
drop table public.test_items;
```

```sql
-- supabase/migrations/<version>_create_daycares.sql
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
```

Convenciones del patrón (a documentar en `AGENTS.md`):

- Nombre de archivo: `<YYYYMMDDHHMMSS>_<nombre_snake_case>.sql`, versión UTC monotónica respecto al último remoto.
- El archivo local usa la versión exacta devuelta por `apply_migration` — nunca un timestamp inventado.
- Identificadores DDL en inglés (regla del repo); datos demo visibles (nombres propios) según el diccionario.
- Toda tabla de `public` nace con RLS activado.
- Paridad historial local↔remoto verificada en cada spec futuro.

## Plan de implementación

1. Crear `supabase/migrations/` con los 2 espejos de las migraciones de prueba (statements literales del historial remoto, ya consultados). Manual: los 2 archivos existen y su SQL coincide con las entradas remotas.
2. Aplicar `create_daycares` vía MCP `apply_migration` (name `create_daycares`, SQL del Modelo de datos). Manual: el MCP devuelve la versión; `supabase_list_migrations` muestra 3 entradas.
3. Guardar `supabase/migrations/<version-devuelta>_create_daycares.sql` con el SQL exacto aplicado. Manual: 3 archivos locales == 3 entradas remotas 1:1 (versión y nombre).
4. Verificar BD vía `execute_sql`: columnas de `daycares` en `information_schema.columns` (exactamente `id`/`name`/`created_at`); `select * from daycares` → 1 fila; RLS activo (`pg_class.relrowsecurity`) y sin policies (`pg_policies`); `get_issues` sin problemas nuevos.
5. Añadir sección "Migraciones (Supabase)" en `AGENTS.md` con el flujo (escribir `.sql` → aplicar vía MCP → guardar archivo con la versión devuelta → verificar paridad → advisors) y las reglas del patrón. Manual: releer la sección y comprobar que describe los pasos 2–4.
6. Verificación final: `git status` sin cambios bajo `app/`; `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `supabase/migrations/` contiene exactamente 3 archivos: `20261225234254_create_test_items_table.sql`, `20261225234607_drop_test_items_table.sql` y `<version>_create_daycares.sql`.
- [x] `supabase_list_migrations` lista 3 entradas y cada versión+nombre coincide 1:1 con un archivo local.
- [x] El SQL de los 2 espejos es idéntico a los statements registrados en `supabase_migrations.schema_migrations`.
- [x] `information_schema.columns` para `public.daycares` devuelve exactamente: `id` (uuid, NOT NULL, default `gen_random_uuid()`), `name` (text, NOT NULL), `created_at` (timestamptz, NOT NULL, default `now()`).
- [x] `select * from public.daycares` devuelve 1 fila con `id = 00000000-0000-4000-8000-000000000001` y `name = 'Guardería Sala Soles'`.
- [x] `daycares` tiene RLS activo (`relrowsecurity = true`) y cero policies en `pg_policies`.
- [x] `get_issues` (security/performance/health) no reporta problemas nuevos relativos a `daycares`.
- [x] `AGENTS.md` incluye la sección de migraciones con el flujo y las reglas del patrón.
- [x] `git status` no muestra cambios bajo `app/`.
- [x] `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`) y `npm run build` pasan.

## Decisiones

- **Sí:** archivos en `supabase/migrations/` aplicados vía MCP `apply_migration` (decisión del usuario) — el repo versiona el esquema y el OAuth del MCP cubre el acceso sin CLI ni tokens.
- **No:** Supabase CLI completo — exige access token y `config.toml` para lo que el MCP ya resuelve.
- **Sí:** traer al repo las 2 migraciones de prueba remotas (decisión del usuario) — paridad local↔remoto desde el arranque, sin drift.
- **Sí:** seed en la misma migración (decisión del usuario) — specs futuros (users, salas) ya disponen de un `daycare_id` real.
- **Sí:** UUID fijo `00000000-0000-4000-8000-000000000001` + `on conflict (id) do nothing` (decisión del usuario) — determinista, re-ejecutable y referenciable por seeds futuros (`...0002` etc.).
- **No:** UUID generado por `gen_random_uuid()` en el seed — obligaría a buscar la guardería por nombre.
- **Sí:** RLS activado sin policies (deny-all) desde la primera migración (decisión del usuario) — `anon`/`authenticated` no ven nada vía Data API hasta que existan policies reales.
- **No:** policies placeholder — sin `users` no hay modelo de acceso real que codificar.
- **Sí:** `daycares` fiel al diccionario (`id`, `name`, `created_at`) — sin `updated_at` ni columnas inventadas.
- **No:** UNIQUE sobre `name` — dos guarderías pueden llamarse igual; la identidad es el `id`.
- **Sí:** `name` del seed en español ("Guardería Sala Soles") — es un nombre propio (dato del usuario), no un enum/tag; el propio diccionario lo ejemplifica.
- **Sí:** cero cambios en `app/` (decisión del usuario) — cliente JS y env vars llegan con la primera pantalla que consuma la BD.
- **Sí:** documentar el patrón en `AGENTS.md` (decisión del usuario) — toda sesión futura lo lee antes que los specs.
- **Sí:** el archivo local usa la versión devuelta por el MCP — espejo exacto garantizado.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Drift local↔remoto (aplicar por MCP sin guardar archivo, o editar archivo sin aplicar) | Criterio de paridad 1:1 en cada spec futuro; la sección de `AGENTS.md` manda el flujo con verificación |
| `apply_migration` con SQL inválido deja entrada trunca | Migraciones transaccionales (sin estado parcial); SQL simple revisado antes de aplicar; si falla, corregir y re-aplicar |
| El seed colisiona si `daycares` ya tuviera filas | `on conflict (id) do nothing`; hoy `public` está vacía |
| RLS deny-all sorprende en demos vía Data API con `anon` | Comportamiento buscado; el acceso se abre con policies en la spec de users; service role y `execute_sql` no se ven afectados |

## Lo que **no** está en esta spec

- Policies RLS de `daycares` y el resto del modelo de acceso.
- Las demás tablas del diccionario (`users`, `rooms`, `children`, `invitations`, `posts`, etc.) y sus seeds.
- Cliente Supabase en la app (`@supabase/supabase-js`, env vars, tipos generados).
- Supabase CLI / stack local / declarative schemas.
- Auth: trigger de `auth.users`.

Cada una de esas, si llega, va en su propia spec.
