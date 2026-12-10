# SPEC 02 — Gestión de niños y perfil (`/kids`, `/kids/[id]`)

> **Estado:** "Verified
> **Depende de:** SPEC 01 (feed-home)
> **Fecha:** 2026-12-09
> **Objetivo:** Implementar las pantallas `references/pantallas/ninos.dc.html` (`/kids`) y `references/pantallas/perfil-nino.dc.html` (`/kids/[id]`) con datos estáticos tipados, navegación real entre ambas y fidelidad visual idéntica al mockup.

## Alcance

**In:**

- Ruta `/kids` como server component: sidebar (`active="kids"`), header "GESTIÓN" / "Niños", botón "Agregar niño" inerte, búsqueda visual (sin filtrar), divisor "SALA SOLES · 8 niños", grid de 2 columnas con los 8 cards de niños del mockup.
- Ruta `/kids/[id]` como server component: sidebar (`active="kids"`), link "Volver a Niños" → `<Link href="/kids">`, header con avatar 84px + nombre + "X años · Sala Soles" + botón "Editar" inerte, card de alergias/notas, card de datos (fecha de nacimiento, sala, ingreso), columna derecha con botón "Resumen del día" inerte, card "PADRES VINCULADOS" con estados y "Vincular otro padre" inerte.
- Navegación real: cards de niños en `/kids` → `<Link href={`/kids/${child.id}`}>` con identificador numérico (`/kids/1` … `/kids/8`); sidebar: Feed → `<Link href="/">`, Niños → `<Link href="/kids">`, logo → `<Link href="/">`.
- Modificación de `app/components/sidebar.tsx`: conectar `<Link>` en logo, Feed y Niños; Avisos, Mi cuenta, "Nueva publicación" y logout quedan inertes.
- Datos estáticos tipados en `app/data/children.ts` con los 8 niños del mockup.
- Componente nuevo: `app/components/child-card.tsx`.
- 404 con `notFound()` para IDs inexistentes o no numéricos.

**Out of scope (specs futuras):**

- Las demás pantallas del mockup (agregar-nino, vincular-padre, resumen-dia, avisos, mi-cuenta, crear/detalle publicación, foto, login, familia).
- Autenticación, base de datos y cualquier interactividad real (agregar/editar niños, vincular padres, búsqueda con filtrado, logout).
- Responsive/menú móvil y dark mode.

## Modelo de datos

```ts
// app/data/children.ts
export type ParentStatus = "active" | "pending";

export interface Parent {
  id: string;
  name: string;
  role: string;           // "Mamá" | "Papá"
  detail: string;         // "activa" | "invitación enviada"
  status: ParentStatus;
  initial: string;
  avatarBg: string;
  statusLabel: string;    // "ACTIVA" | "PENDIENTE"
  statusBadgeBg: string;
  statusBadgeColor: string;
}

export type BadgeType = "allergy" | "action";

export interface ChildBadge {
  type: BadgeType;
  label: string;          // "MANÍ" | "LACTOSA" | "VINCULAR"
  bg: string;
  color: string;
}

export interface Child {
  id: number;            // identificador numérico (1..8)
  firstName: string;
  lastName: string;
  age: number;
  classroom: string;
  birthDate: string;
  enrollmentDate: string;
  initial: string;
  avatarBg: string;
  avatarColor: string;
  parentCount: number;   // conteo del mockup para el card; la BD lo derivará
  allergies?: string;
  notes?: string;
  linkedParents: Parent[];
  badges: ChildBadge[];
}

export const children: Child[] = [/* los 8 niños del mockup */];
```

El `currentUser` ya existe en `app/data/feed.ts` — no se duplica.

Convenciones de color derivadas del mockup (`ninos.dc.html`):

| Nombre          | id       | Initial | avatarBg | avatarColor | age | parents | badges                       |
| --------------- | -------- | ------- | -------- | ----------- | --- | ------- | ---------------------------- |
| Mateo Fernández | 1        | M       | #A9D9E8  | #1F7A93     | 3   | 2       | MANÍ (#FBD8CC / #D9684A)     |
| Sofía Méndez    | 2        | S       | #F4B8CC  | #C44A7A     | 2   | 1       | —                            |
| Benjamín Ruiz   | 3        | B       | #B9DEC4  | #3E8B62     | 3   | 2       | —                            |
| Valentina Soto  | 4        | V       | #F4DC8E  | #9A7B1E     | 2   | 0       | VINCULAR (#F9D2DE / #C56486) |
| Tomás Díaz      | 5        | T       | #C9B6E8  | #7B5FC0     | 3   | 1       | LACTOSA (#FBD8CC / #D9684A)  |
| Emma Castro     | 6        | E       | #F4B8CC  | #C44A7A     | 2   | 1       | —                            |
| Lucas Romero    | 7        | L       | #A9D9E8  | #1F7A93     | 3   | 1       | —                            |
| Olivia Vega     | 8        | O       | #B9DEC4  | #3E8B62     | 2   | 1       | —                            |

Perfil (`perfil-nino.dc.html`): solo Mateo tiene datos completos en el mockup — alergias "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.", nacimiento "12 mar 2022", ingreso "feb 2025", padres Lucía Fernández (Mamá · activa → ACTIVA, #C9B6E8) y Diego Fernández (Papá · invitación enviada → PENDIENTE, #A9C7E8). Los demás niños mantienen la misma estructura con `linkedParents: []`, sin alergias y con fechas coherentes (sin copia visual inventada más allá de lo mínimo).

## Plan de implementación

1. `app/data/children.ts`: tipos `Parent`, `ChildBadge`, `Child` (`id: number`) + array `children` con los 8 niños del mockup (ids 1..8). Manual: `npx tsc --noEmit`.
2. `app/components/sidebar.tsx` (modificar): importar `Link` de `next/link`; logo → `<Link href="/">`, Feed → `<Link href="/">`, Niños → `<Link href="/kids">`; Avisos, Mi cuenta, "Nueva publicación", tarjeta de usuario y logout quedan inertes. Manual: `/` sigue renderizando igual con Feed activo.
3. `app/components/child-card.tsx`: card envuelta en `<Link href={`/kids/${child.id}`}>` con avatar circular (inicial, colores del modelo), nombre, subtítulo "X años · N padres vinculados / sin padres vinculados", badge (si hay) o chevron. Manual: `npx tsc --noEmit`.
4. `app/kids/page.tsx`: `<Sidebar active="kids" />` + main con scroll propio, contenido max-width 880px, header "GESTIÓN" / "Niños" + "Agregar niño" inerte, búsqueda visual inerte, divisor "SALA SOLES · 8 niños", grid 2 columnas con `children.map`. Manual: comparar `/kids` lado a lado con `references/pantallas/ninos.dc.html`.
5. `app/kids/[id]/page.tsx`: lookup por `Number(params.id)` contra `child.id`, con `notFound()` si no existe o no es numérico; "Volver a Niños" → `<Link href="/kids">`; header (avatar 84px, nombre, "X años · Sala Soles", "Editar" inerte); card de alergias solo si hay notas; card de datos; columna derecha con "Resumen del día" inerte, card "PADRES VINCULADOS" con badges ACTIVA/PENDIENTE y "Vincular otro padre" inerte. Manual: comparar `/kids/1` lado a lado con `references/pantallas/perfil-nino.dc.html` y `references/screenshots/perfil-nino.png`.
6. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `npm run dev` arranca sin errores y `/kids` y `/kids/1` no lanzan errores en consola del navegador.
- [x] `/kids` coincide visualmente con `references/pantallas/ninos.dc.html` (sidebar 248px sticky con Niños activo, main con scroll propio, contenido max 880px, grid 2 columnas).
- [x] Header exacto: eyebrow "GESTIÓN", título "Niños", botón "Agregar niño" presente e inerte.
- [x] Búsqueda "Buscar niño…" presente y sin funcionalidad (solo visual).
- [x] Divisor "SALA SOLES" + "8 niños" presente.
- [x] Los 8 cards muestran inicial, nombre completo, "X años · N padres vinculados" (o "sin padres vinculados") y el badge correcto (MANÍ, LACTOSA, VINCULAR) o chevron según el mockup.
- [x] Click en un card navega a `/kids/[id]` (ej: Mateo → `/kids/1`).
- [x] `/kids/1` coincide visualmente con `references/pantallas/perfil-nino.dc.html` (avatar 84px, "3 años · Sala Soles", card rosa de alergias, datos 12 mar 2022 / Soles / feb 2025, padres Lucía ACTIVA y Diego PENDIENTE).
- [x] "Volver a Niños" navega a `/kids`; "Editar", "Resumen del día" y "Vincular otro padre" son inertes.
- [x] Sidebar: Feed navega a `/`, Niños navega a `/kids`; Avisos, Mi cuenta, "Nueva publicación" y logout son inertes.
- [x] Rutas inexistentes como `/kids/999` e `/kids/abc` retornan 404 de Next.js.
- [x] Fredoka y Nunito se sirven self-hosted; no hay `<link>` a fonts.googleapis.com en el HTML.
- [x] `npx tsc --noEmit` y `npm run lint` sin errores nuevos en `app/` (los 2 preexistentes de `references/pantallas/support.js` no cuentan).
- [x] `npm run build` compila.

## Decisiones

- **Sí:** rutas `/kids` y `/kids/[id]` con identificador numérico (`/kids/1` … `/kids/8`) — decisión del usuario (actualización 2026-12-09, sustituye la nomenclatura de slugs); rutas en inglés aunque la UI sea en español (regla de código del repo).
- **No:** slugs tipo `/kids/mateo` — sustituidos por IDs numéricos a pedido del usuario; anticipan el identificador que usará la BD.
- **No:** `/ninos` — inconsistente con la regla de código en inglés.
- **Sí:** sidebar existente modificado con `<Link>` en logo/Feed/Niños — la prop `active` ya estaba prevista en SPEC 01; evita duplicación.
- **No:** sidebar nuevo — duplicaría el existente.
- **Sí:** `<Link>` real entre `/kids` y `/kids/[id]` — ambas pantallas existen en esta spec.
- **No:** links inertes en los cards — ya hay destino real.
- **Sí:** botones inertes (`<a>` sin `href`) para "Agregar niño", "Editar", "Resumen del día", "Vincular otro padre", "Nueva publicación" y logout — consistente con SPEC 01; cada uno se conecta en su propia spec.
- **No:** rutas placeholder que 404ean — ruido durante el desarrollo.
- **Sí:** búsqueda solo visual (decisión del usuario) — consistente con el enfoque estático; el filtrado real llega con la BD.
- **No:** client component con `useState` — innecesario sin filtrado.
- **Sí:** módulo tipado `app/data/children.ts` con `Parent` como tipo separado y `ChildBadge` con `type: "allergy" | "action"` (aprobado por el usuario) — punto único de reemplazo cuando llegue la BD.
- **No:** datos inline en `page.tsx` — mezclaría copia y estructura.
- **Sí:** `notFound()` para IDs inexistentes o no numéricos (`/kids/999`, `/kids/abc`) — comportamiento estándar de Next.js.
- **Sí:** datos de perfil completos solo para Mateo (único niño con mockup de perfil); el resto usa la misma estructura con campos mínimos.
- **No:** inventar padres/alergias para los demás niños — sin referencia visual.
- **Sí:** campo `parentCount: number` en `Child` (decisión del usuario durante la implementación, 2026-12-09) — los cards de `/kids` muestran el conteo del mockup ("1 padre vinculado", etc.) sin inventar padres; `linkedParents` conserva el detalle (solo Mateo lo tiene).
- **Sí:** valores internos en inglés (`ParentStatus`, `BadgeType`) con labels visuales en español — regla de código limpio del repo.
- **No:** responsive/móvil y dark mode — el mockup no los define; fidelidad pixel primero.
- No replicar artefactos del runtime dc (`support.js`, `<template id="__bundler_thumbnail">`).

## Riesgos

| Riesgo                                                            | Mitigación                                                                        |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Cambiar `<a>` → `<Link>` en el sidebar altera estilos de SPEC 01  | `<Link>` renderiza `<a>`; los `className` condicionales por `active` se mantienen |
| URL con id no numérico (`/kids/abc`)                              | `Number(params.id)` → `NaN`, no matchea ningún `child.id` → `notFound()` (404)    |
| `/` de SPEC 01 debe seguir idéntico tras el cambio de sidebar     | Paso 2 verifica que `/` sigue renderizando igual con Feed activo                  |

## Lo que **no** está en esta spec

- Las demás pantallas del mockup (agregar-nino, vincular-padre, resumen-dia, avisos, mi-cuenta, publicaciones, foto, login, familia).
- Autenticación y base de datos.
- Interactividad real (agregar/editar niños, vincular padres, búsqueda con filtrado, logout).
- Responsive/móvil y dark mode.

Cada una de esas, si llega, va en su propia spec.
