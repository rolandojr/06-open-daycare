# SPEC 06 — Modal "Nueva publicación"

> **Estado:** Verified
> **Depende de:** SPEC 01 (feed-home), SPEC 02 (kids-management)
> **Fecha:** 2026-12-15
> **Objetivo:** Implementar la creación de publicación de `references/pantallas/crear-publicacion.dc.html` como modal overlay disparado desde el botón "Nueva publicación" del sidebar y la caja "Compartí un momento…" de `/`, con validación de destinatario, tipo y descripción al publicar y sin persistencia real.

## Alcance

**In:**

- `app/components/new-post-modal.tsx` (nuevo, `"use client"`): dos disparadores con los estilos exactos de los `<a>` actuales según prop `variant` — `"sidebar"` (pill gradiente `#F4977E→#EE8164`, icono +, shadow) y `"composer"` (caja de `/`: avatar "C", "Compartí un momento…", icono cámara), ambos con `cursor-pointer`; overlay con backdrop sobre toda la página; card centrada max-width 580px, fondo `#FBF4EC`, borde `#ECE0D0`, radius 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)` (overlay centrado normalizado como SPEC 04/05; el wrapper `flex-start` del mockup es artefacto del runtime dc).
- Header del modal (padding 20px 26px, borde inferior `#ECE0D0`): "Cancelar" (`#94887B`, 15px, weight 700) izquierda, "Nueva publicación" (Fredoka 18px, weight 600) centro, "Publicar" (`#D9583C`, 15px, weight 800) derecha.
- PARA: chips dinámicos desde `app/data/children.ts` (los 8 niños, avatar 26px con `initial`/`avatarBg`/`avatarColor`) + chip "Toda la sala" sin avatar; seleccionado: fondo `#3F362E`, texto blanco; sin seleccionar: fondo `#FFFDF9`, borde 1.5px `#ECE0D0`, color `#6E6359`. Multi-selección de niños; "Toda la sala" exclusiva (marcarla desmarca niños y viceversa).
- TIPO: 7 pills con su color identidad del mockup — Comida `#9A7B1E`/blanco, Siesta `#E7DCF6`/`#7B5FC0`, Actividad `#2E89A6`/blanco, Logro `#CFEBD8`/`#3E9B6C`, Ánimo `#F9D2DE`/`#C56486`, Foto `#FBD8CC`/`#D9684A`, Anuncio `#CCD8F4`/`#4E72C8`; selección única, sin preselección; la seleccionada agrega anillo/borde `#3F362E`.
- DESCRIPCIÓN: textarea abre vacío, placeholder "Contá cómo le fue hoy…", min-height 120px, resize vertical.
- FOTOS: decorativa — tile 96×96 con icono de imagen + tile "Agregar" dashed, renderizados tal cual el mockup, sin acción.
- Labels uppercase 12px weight 800 letter-spacing .7px color `#94887B`; textarea fondo `#fff`, borde 1.5px `#EADFD0`, radius 14px, padding 14px 16px, font 15px.
- Validación al pulsar "Publicar": al menos un destino (niño(s) o "Toda la sala"); un TIPO; descripción no vacía tras trim.
- Errores inline `#D9583C` bajo la sección correspondiente (PARA, TIPO) y bajo el textarea (DESCRIPCIÓN, con borde rojo); recalculados en cada intento de Publicar y al corregir el campo en error.
- Éxito: cierra el modal sin feedback (sin toast, sin post nuevo en el feed).
- Cierre: "Cancelar", backdrop y Esc cierran descartando; estado reseteado al cerrar (reabrir muestra form limpio).
- Accesibilidad mínima: `role="dialog"`, `aria-modal="true"`, autofocus en el primer chip al abrir; listener de Esc montado solo con el modal abierto.
- Modificación de `app/components/sidebar.tsx`: `<a>` inerte "Nueva publicación" → `<NewPostModal variant="sidebar" />`.
- Modificación de `app/page.tsx`: `<a>` inerte "Compartí un momento…" → `<NewPostModal variant="composer" />`.

**Out of scope (specs futuras):**

- Persistencia real: el post publicado no aparece en el feed; sin toast.
- Upload/preview de fotos reales; screens detalle-publicacion y foto.
- Mapeo TIPO→`PostKind` de `feed.ts` y nuevos badges en `post-card.tsx` (llega con la BD).
- Animaciones de entrada/salida del modal (el mockup no las define).
- Las demás pantallas del mockup (resumen-dia, avisos, mi-cuenta, familia).
- Responsive/móvil y dark mode.

## Modelo de datos

Sin datos persistidos nuevos; `app/data/feed.ts` y `app/data/children.ts` no se modifican (los chips leen `children`). Estado transitorio del form en el client component:

```ts
// estado local en app/components/new-post-modal.tsx
export type PostType =
  | "food" | "nap" | "activity" | "achievement"
  | "mood" | "photo" | "announcement";

interface NewPostFormState {
  childIds: number[];      // ids de children.ts seleccionados
  wholeClassroom: boolean; // "Toda la sala", exclusiva con childIds
  type: PostType | null;   // requerido, sin preselección
  description: string;     // requerida
}

type NewPostFormErrors = Partial<Record<"audience" | "type" | "description", string>>;

interface NewPostModalProps {
  variant: "sidebar" | "composer"; // trigger con los estilos del <a> correspondiente
}
```

Labels TIPO en español vía mapa (`food`→"Comida", `nap`→"Siesta", `activity`→"Actividad", `achievement`→"Logro", `mood`→"Ánimo", `photo`→"Foto", `announcement`→"Anuncio"); valores internos en inglés, regla del repo.

## Plan de implementación

1. `app/components/new-post-modal.tsx`: `"use client"`; prop `variant`; triggers sidebar/composer con estilos exactos; overlay + card (580px, `#FBF4EC`, radius 24px, sombra); header Cancelar/"Nueva publicación"/Publicar; apertura/cierre por trigger, backdrop, Esc y Cancelar. Manual: abrir/cerrar desde ambos triggers; `npx tsc --noEmit`.
2. Cuerpo: PARA (chips de los 8 niños + "Toda la sala", multi + exclusiva), TIPO (7 pills, colores del mockup, anillo en la seleccionada), DESCRIPCIÓN (textarea), FOTOS (2 tiles inertes). Manual: comparar lado a lado con `references/pantallas/crear-publicacion.dc.html`.
3. Validación: destino + tipo + descripción; errores inline `#D9583C`; con errores no cierra; con datos válidos cierra; reset al cerrar. Manual: Publicar vacío → 3 errores; solo descripción → 2 errores; completo → cierra; reabrir → limpio.
4. `app/components/sidebar.tsx` y `app/page.tsx` (modificar): reemplazar cada `<a>` inerte por `<NewPostModal />` con su `variant`. Manual: `/` y `/kids` con modal cerrado idénticos a SPEC 01/02; ambos triggers abren el modal.
5. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `npm run dev` arranca sin errores y abrir/cerrar el modal desde el sidebar y desde la caja de `/` no lanza errores en consola del navegador.
- [x] Con el modal cerrado, `/` es idéntico a SPEC 01 y `/kids` idéntico a SPEC 02; ambos disparadores conservan sus estilos exactos (incl. `cursor-pointer`).
- [x] El modal abierto coincide con `references/pantallas/crear-publicacion.dc.html`: card max 580px, fondo `#FBF4EC`, borde `#ECE0D0`, radius 24px, sombra del mockup; header "Cancelar / Nueva publicación / Publicar".
- [x] PARA muestra los 8 niños de `app/data/children.ts` con avatar (inicial + colores) y el chip "Toda la sala"; seleccionar un niño lo marca con fondo `#3F362E` y texto blanco.
- [x] Se pueden seleccionar varios niños; marcar "Toda la sala" desmarca los niños y marcar un niño desmarca "Toda la sala".
- [x] TIPO muestra las 7 pills con sus colores exactos del mockup, sin preselección; clic selecciona una única pill con anillo `#3F362E`.
- [x] DESCRIPCIÓN abre vacío con placeholder "Contá cómo le fue hoy…"; FOTOS muestra los 2 tiles del mockup y "Agregar" no abre selector.
- [x] Publicar con el form vacío muestra error inline en PARA, TIPO y DESCRIPCIÓN, y el modal no se cierra.
- [x] Publicar con datos válidos cierra el modal; no aparece toast ni post nuevo en el feed.
- [x] "Cancelar", backdrop y Esc cierran el modal descartando lo escrito.
- [x] Reabrir el modal muestra el form limpio (sin niños, sin tipo, descripción vacía, sin errores).
- [x] El modal declara `role="dialog"` y `aria-modal="true"`, y el foco va al primer chip al abrirse.
- [x] Fredoka y Nunito se sirven self-hosted; no hay `<link>` a fonts.googleapis.com en el HTML.
- [x] `npx tsc --noEmit` y `npm run lint` sin errores nuevos en `app/` (los 2 preexistentes de `references/pantallas/support.js` no cuentan).
- [x] `npm run build` compila.

## Decisiones

- **Sí:** modal overlay (decisión del usuario) sobre cualquier página que renderiza el sidebar; sustituye el `<a>` inerte como SPEC 04/05.
- **No:** página independiente — rompe el patrón de SPEC 04/05.
- **Sí:** dos disparadores, sidebar + composer (decisión del usuario); dos instancias independientes del componente, cada una con su `open`, sin estado compartido.
- **No:** context/estado compartido para una única instancia — exigiría convertir páginas server en client.
- **Sí:** chips dinámicos desde `children.ts` (decisión del usuario) — el mockup muestra 3 como artefacto demo, igual que SPEC 02.
- **Sí:** multi-selección + "Toda la sala" exclusiva (decisión del usuario) — coherente con las audiencias del feed.
- **Sí:** TIPO requerido sin preselección (decisión del usuario) — el mockup no demuestra preselección; los 7 colores son identidad, no estado.
- **Sí:** pills siempre con color identidad + anillo `#3F362E` en la seleccionada (decisión del usuario) — el modal abierto coincide con el mockup y la selección es observable.
- **No:** neutra-sin-selección — el estado inicial divergiría del mockup.
- **Sí:** descripción requerida, abre vacía con placeholder (decisión del usuario) — texto demo descartado como artefacto, criterio forms de SPEC 04/05.
- **Sí:** Publicar valida y cierra sin persistencia ni toast (decisión del usuario) — patrón "no fingir" de SPEC 03/04/05.
- **No:** post en memoria en el feed — fingiría un alta que no persiste.
- **Sí:** FOTOS decorativa/inerte (decisión del usuario) — sin upload ni file picker.
- **Sí:** overlay centrado normalizado — el wrapper `flex-start` es artefacto del runtime dc (patrón SPEC 04/05).
- **Sí:** `PostType` en inglés con labels en español vía mapa — regla del repo (SPEC 01).
- **No:** extender `PostKind` de `feed.ts` — sin persistencia no hay mapeo modal→feed.
- **Sí:** accesibilidad mínima (`role="dialog"`, `aria-modal`, autofocus en el primer chip) — estándar, no definida en el mockup.
- **No:** animaciones de entrada/salida — el mockup no las define.
- No replicar artefactos del runtime dc (`support.js`, `<template id="__bundler_thumbnail">`).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Reemplazar los `<a>` inertes altera el layout de sidebar/`/` | Cada trigger conserva los estilos exactos del `<a>`; el paso 4 re-verifica `/` y `/kids` contra SPEC 01/02 |
| Dos instancias del modal montadas en `/` (sidebar + composer) | Cada overlay solo existe renderizado cuando su `open=true`; el listener de Esc se monta solo con el modal abierto |
| 8 chips + 7 pills pueden desbordar los 580px | `flex-wrap` como el mockup; verificación visual lado a lado |

## Lo que **no** está en esta spec

- Persistencia real: el post no aparece en el feed (llega con la BD en otra spec).
- Upload de fotos; pantalla detalle-publicacion; mapeo TIPO→`PostKind` y badges nuevos.
- Las demás pantallas del mockup (resumen-dia, avisos, mi-cuenta, familia).
- Responsive/móvil y dark mode.

Cada una de esas, si llega, va en su propia spec.
