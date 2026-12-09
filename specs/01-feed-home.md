# SPEC 01 — Feed como home (/)

> **Estado:** Implemented
> **Depende de:** Ninguna (primer spec)
> **Fecha:** 2026-12-08
> **Objetivo:** Implementar la pantalla del mockup `references/pantallas/feed.dc.html` como ruta `/`, con datos estáticos tipados (sin auth ni BD) y fidelidad visual idéntica al mockup.

## Alcance

**In:**

- Ruta `/` como server component con el feed completo del mockup: sidebar (logo OpenDaycare · Sala Soles, botón "Nueva publicación", nav Feed/Niños/Avisos/Mi cuenta con Feed activo, tarjeta "Caro Giménez · Maestra · Soles" + logout), header ("GUARDERÍA · SALA SOLES", "Buenas, Caro", "12 niños · martes 17 jun"), caja "Compartí un momento…", divisor "PUBLICADO HOY" y los 3 posts (logro, actividad con placeholder de foto, anuncio).
- Datos estáticos tipados en `app/data/feed.ts` con la copia exacta del mockup.
- Componentes reutilizables: `app/components/sidebar.tsx` y `app/components/post-card.tsx`.
- `app/layout.tsx`: Fredoka + Nunito vía `next/font/google`, `lang="es"`, metadata "OpenDaycare".
- `app/globals.css`: tokens y estilos base de la paleta del mockup (incluye scrollbar).
- Links inertes: `<a>` sin `href` (manteniendo `cursor: pointer` para fidelidad).

**Out of scope (spec futuras):**

- Las demás pantallas del mockup (niños, avisos, mi-cuenta, crear/detalle publicación, foto, login, familia).
- Autenticación, base de datos y cualquier interactividad real (likes, comentarios, editar, logout).
- Responsive/menú móvil y dark mode.

## Modelo de datos

```ts
// app/data/feed.ts
export type PostKind = "achievement" | "activity" | "announcement";

export interface FeedPost {
  id: string;
  kind: PostKind;
  title: string;        // "Mateo" | "Anuncio general"
  time: string;         // "14:20"
  byline: string;       // "publicado por vos"
  audience: string;     // "Para: familia de Mateo" | "Para: toda la sala"
  body: string;
  photoLabel?: string;  // solo "activity": "Foto · pintando con témperas"
  hearts: number;
  comments: number;
}

export const currentUser = { initial: "C", name: "Caro Giménez", role: "Maestra · Soles" };
export const classroom = { eyebrow: "GUARDERÍA · SALA SOLES", greeting: "Buenas, Caro", summary: "12 niños · martes 17 jun" };
export const posts: FeedPost[] = [/* los 3 posts del mockup, copia exacta */];
```

Convenciones derivadas de `kind` (mapeo en `post-card.tsx`). Valores internos en inglés; la etiqueta visual del badge se resuelve con un mapa de labels en español:

- Badge: `achievement` → fondo `#CFEBD8` / texto+punto `#3E9B6C`, label "LOGRO"; `activity` → `#C7E7F1` / `#2E89A6`, label "ACTIVIDAD"; `announcement` → `#CCD8F4` / `#4E72C8`, label "ANUNCIO".
- Avatar: `achievement`/`activity` → inicial del niño (fondo `#A9D9E8`, color `#1F7A93`, Fredoka); `announcement` → SVG megáfono (fondo `#CCD8F4`, color `#4E72C8`).

## Plan de implementación

1. `app/layout.tsx`: reemplazar Geist por Fredoka + Nunito (`next/font/google`, variables `--font-fredoka`/`--font-nunito`), `lang="es"`, metadata `title: "OpenDaycare"`. Manual: `npm run dev` compila.
2. `app/globals.css`: eliminar tokens y dark mode del scaffold; definir en `@theme inline` fuentes (`--font-sans: var(--font-nunito)`, `--font-display: var(--font-fredoka)`) y paleta crema (bg `#F6ECDF`, panel `#FFFDF9`, borde `#ECE0D0`, texto `#3F362E`, acento `#D9583C`); body y scrollbar según el mockup. Manual: fondo crema visible en `/`.
3. `app/data/feed.ts`: tipos + constantes de la sección anterior. Manual: `npx tsc --noEmit`.
4. `app/components/sidebar.tsx`: sidebar sticky de 248px del mockup, prop `active="feed"`, links inertes, tarjeta de usuario y logout inerte.
5. `app/components/post-card.tsx`: tarjeta según `kind` (avatar, badge, audiencia, cuerpo, placeholder de foto, contadores, "Editar" inerte).
6. `app/page.tsx`: componer `/` con sidebar + main (max-width 760px, header, composer inerte, divisor, `posts.map`). Manual: comparar `/` lado a lado con `references/pantallas/feed.dc.html` y `references/screenshots/feed.png`.

## Criterios de aceptación

- [ ] `npm run dev` arranca sin errores y `/` no lanza errores en consola del navegador.
- [ ] `/` coincide visualmente con `references/pantallas/feed.dc.html` (sidebar 248px sticky, main con scroll propio, contenido max 760px).
- [ ] Header exacto: "GUARDERÍA · SALA SOLES", "Buenas, Caro", "12 niños · martes 17 jun".
- [ ] Caja "Compartí un momento…" con avatar "C" e ícono de cámara.
- [ ] Divisor "PUBLICADO HOY" presente.
- [ ] Tres posts en orden logro → actividad → anuncio con textos, horas, audiencias y contadores del mockup (3/1, 5/2, 8/0) y "Editar" en cada uno.
- [ ] El post de actividad muestra el placeholder de foto con borde punteado y texto "Foto · pintando con témperas".
- [ ] Ningún elemento navega: Niños, Avisos, Mi cuenta, Nueva publicación, composer, Editar, comentarios y logout son inertes.
- [ ] Fredoka y Nunito se sirven self-hosted (next/font); no hay `<link>` a fonts.googleapis.com en el HTML.
- [ ] `npx tsc --noEmit` y `npm run lint` sin errores nuevos en `app/` (los 2 preexistentes de `references/pantallas/support.js` no cuentan).
- [ ] `npm run build` compila.

## Decisiones

- **Sí:** links inertes (`<a>` sin `href`) — las pantallas destino no existen; cada una se conecta en su propia spec.
- **No:** rutas reales que 404ean — ruido durante el desarrollo.
- **Sí:** módulo tipado `app/data/feed.ts` — punto único de reemplazo cuando llegue la BD.
- **No:** datos inline en `page.tsx` — mezclaría copia y estructura.
- **Sí:** extraer `sidebar.tsx` y `post-card.tsx` en `app/components/` — los reutilizan niños/avisos/mi-cuenta.
- **Sí:** `next/font/google` — self-hosted, mismo render, sin dependencia externa.
- **No:** `<link>` de Google Fonts — innecesario en Next.js.
- **Sí:** desktop-only — el mockup no define móvil; fidelidad pixel primero.
- **No:** responsive inventado — sin referencia; se decide en otra spec.
- **Sí:** contenido hardcodeado del mockup (nombres, fechas) — el contenido es parte del diseño hasta que haya BD.
- **Sí:** valores internos en inglés (`PostKind` = `"achievement" | "activity" | "announcement"`) — regla de código limpio del repo; las etiquetas visuales ("LOGRO", "ACTIVIDAD", "ANUNCIO") y toda la copia siguen en español vía mapa de labels.
- No replicar artefactos del runtime dc (`support.js`, `<template id="__bundler_thumbnail">`).

## Riesgos

| Riesgo                                                     | Mitigación                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------ |
| Residuos del scaffold (dark mode, Geist, colores zinc)     | Pasos 1–2 reemplazan por completo fuentes y tokens de `globals.css` |
| `next/font` necesita red la primera vez (descarga de fonts) | Correr `npm run dev` con red al menos una vez; luego queda en caché |

## Lo que **no** está en esta spec

- Las demás pantallas del mockup (niños, avisos, mi-cuenta, publicaciones, foto, login, familia).
- Autenticación y base de datos.
- Interactividad real (likes, comentarios, editar, logout).
- Responsive/móvil y dark mode.

Cada una de esas, si llega, va en su propia spec.
