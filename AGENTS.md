<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Project

Next.js 16.5.1 (App Router) + React 19 + TypeScript strict + Tailwind CSS v4. The app code is still the create-next-app scaffold; the product is specified by static reference mockups, not by code:

- `references/pantallas/*.dc.html` — self-contained HTML design mockups (Spanish screen names: login, feed, ninos, familia-feed, resumen-dia, avisos, …). They open directly in a browser (run on the bundled `dc-runtime`). Treat them as the source of truth for screens, routes, and Spanish UI copy.
- `references/screenshots/*.png` — rendered references of the same screens.
- `references/` is read-only input: never "fix" or refactor it. `pantallas/support.js` is a generated runtime file (see its header) — errors reported in it are not app bugs.

## Commands

- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` — bare ESLint 10 (flat config in `eslint.config.mjs`); there is no `next lint`. Currently fails with 2 errors in the generated `references/pantallas/support.js`; all `app/` code passes. Don't edit support.js to appease the linter — if needed, exclude `references/**` in the ESLint config instead.
- Typecheck: `npx tsc --noEmit` (no dedicated script; `next build` also type-checks).
- No test framework is configured — don't invent or guess test commands.

## Toolchain quirks

- Tailwind v4 is wired through `next.config.ts` Turbopack rules (`@tailwindcss/turbopack`). There is no PostCSS config and `@tailwindcss/postcss` is not installed — don't add either. Design tokens live in `app/globals.css` (`@theme inline`).
- `cacheComponents` and `partialPrefetching` are enabled in `next.config.ts`; data fetching/caching in server components must follow those rules — check the bundled docs (`node_modules/next/dist/docs/`, per the block above) before writing pages that fetch data.

## MCPs

- Playwright: screenshots and any Playwright output go in `.playwright-mcp/` (gitignored).
- Context7: use it to fetch current framework docs instead of relying on training data.
- Supabase (remote, OAuth): connected to project ref `azbsthhmkpltdwmhzudb` (features: docs, account, database, debugging, development, functions, branching, feedback, notebooks). Server config lives in `~/.config/opencode/opencode.jsonc`; if auth expires run `opencode mcp auth supabase`. Use it for schema inspection, migrations, SQL execution, logs, and project management against the real database instead of guessing — never expose or commit service keys or secrets.

## Migraciones (Supabase)

El esquema vive versionado en `supabase/migrations/` y se aplica al proyecto remoto (`azbsthhmkpltdwmhzudb`) vía MCP `apply_migration` — sin Supabase CLI ni tokens de servicio. Flujo obligatorio para todo cambio de esquema:

1. Escribir el `.sql` del cambio (identificadores DDL en inglés; seed solo si el spec lo pide).
2. Aplicarlo con MCP `apply_migration` (name en snake_case, p. ej. `create_daycares`).
3. Guardar `supabase/migrations/<version-devuelta>_<name>.sql` con el SQL exacto aplicado. La versión la asigna el MCP (`YYYYMMDDHHMMSS`, UTC, monotónica respecto al último remoto) — nunca inventar un timestamp. Si la respuesta no trae la versión, leerla de `supabase_migrations.schema_migrations`.
4. Verificar paridad de historial: cada entrada de `supabase_list_migrations` coincide 1:1 (versión y nombre) con un archivo local en `supabase/migrations/`, y viceversa.
5. Verificar el resultado con `execute_sql` (estructura, seeds, RLS) y revisar advisors con `get_issues` (security/performance/health) — sin problemas nuevos.

Reglas del patrón:

- Nombre de archivo: `<YYYYMMDDHHMMSS>_<nombre_snake_case>.sql`.
- El archivo local usa la versión exacta devuelta por `apply_migration` — espejo exacto del remoto, sin drift.
- Identificadores DDL en inglés (regla del repo); datos demo visibles (nombres propios) según el diccionario `docs`.
- Toda tabla de `public` nace con RLS activado (deny-all hasta que existan policies reales).
- Paridad historial local↔remoto verificada en cada spec futuro.

## Spec Driven Development - Skills

- /spec Usaremos esta habilidad para crear las especificaciones
- /spec-impl Usaremos esta skill para hacer las implementaciones
- /spec-check Usaremos esta skill para verificar los criterios de aceptación de un spec

### Ubicación de specs

- Specs de base de datos (esquema, migraciones, RLS, seeds, SQL, tablas Supabase): van en `specs/database/NN-slug.md`.
- Specs de UI/pantallas y demás: van en `specs/NN-slug.md` (raíz).
- La numeración NN es global y secuencial entre `specs/` y `specs/database/` (hoy: 01–06 en raíz, 07–08 en `specs/database/`). El siguiente spec usa el número mayor existente + 1.

## Spec Check - Subagent

- `@spec-check <path-to-spec>` — verifica los criterios de aceptación de un spec usando Playwright para capturas visuales y comparaciones con el mockup. Ejecuta `tsc`, `lint` y `build` automáticamente.

## Supabase Skills (`.agents/skills/`)

- `supabase` — usar en cualquier tarea que involucre Supabase (Database, Auth, RLS, Edge Functions, Realtime, Storage, CLI o MCP). Supabase cambia con frecuencia: verificar contra el changelog y la documentación actual antes de implementar, y verificar cada fix con una query de prueba.
- `supabase-postgres-best-practices` — cargar ANTES de escribir o modificar SQL, esquemas, migraciones, índices, triggers, políticas RLS, o al diagnosticar queries lentos / timeouts / locks. Reglas de rendimiento y diseño priorizadas por impacto.

 ## Reglas de código 
 - Usar código limpio, nombres, funciones, variables, etc en inglés 