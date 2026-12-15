# SPEC 04 — Modal "Agregar niño" sobre `/kids`

> **Estado:** Implemented
> **Depende de:** SPEC 02 (kids-management)
> **Fecha:** 2026-12-14
> **Objetivo:** Implementar el alta de niño de `references/pantallas/agregar-nino.dc.html` como modal overlay sobre `/kids`, con validación de nombre y fecha al guardar y sin persistencia real.

## Alcance

**In:**

- `app/components/add-kid-modal.tsx` (nuevo, `"use client"`): botón trigger "Agregar niño" con los estilos exactos del `<a>` actual (gradiente `#F4977E→#EE8164`, icono +, sombra), estado `open`; overlay con backdrop sobre toda la página; card centrada max-width 520px, fondo `#FBF4EC`, borde `#ECE0D0`, radius 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`.
- Header del modal: "Cancelar" (`#94887B`, 15px, weight 700) izquierda, "Agregar niño" (Fredoka 18px, weight 600) centro, "Guardar" (`#D9583C`, 15px, weight 800) derecha, con borde inferior `#ECE0D0`.
- Cuerpo: NOMBRE COMPLETO (input, placeholder "Ej. Martina López"); fila de dos columnas con FECHA DE NACIMIENTO (input, placeholder "dd/mm/aaaa") y SALA (select nativo con única opción "Soles" y chevron); ALERGIAS (ETIQUETAS) (input, placeholder "Ej. Maní, Lactosa"); NOTAS MÉDICAS (textarea, placeholder "Indicaciones, medicación, contactos…", min-height 90px, resize vertical).
- Labels uppercase 12px weight 800 letter-spacing .7px color `#94887B`; inputs fondo `#fff`, borde 1.5px `#EADFD0`, radius 14px, padding 13px 16px, font 15px.
- Validación al pulsar "Guardar": nombre requerido (no vacío tras trim); fecha requerida en formato `dd/mm/aaaa` y fecha de calendario real; sala siempre "Soles"; alergias y notas opcionales.
- Errores inline: mensaje rojo `#D9583C` bajo el campo + borde rojo del input; se recalculan en cada intento de Guardar y al editar un campo que ya mostraba error.
- Éxito: cierra el modal sin feedback (sin toast, sin cambios en la lista).
- Cierre sin guardar: click en backdrop, tecla Esc o "Cancelar" cierran descartando lo escrito; el estado se resetea al cerrar (reabrir muestra campos limpios).
- Accesibilidad mínima: `role="dialog"`, `aria-modal="true"`, autofocus en el campo nombre al abrir; listener de Esc montado solo con el modal abierto.
- Modificación de `app/kids/page.tsx`: `<a>` inerte "Agregar niño" → `<AddKidModal />`; el resto de la página sin cambios.

**Out of scope (specs futuras):**

- Persistencia real (localStorage/BD): el niño guardado no aparece en `/kids`; sin toast de confirmación.
- Input de tags/chips para alergias; dropdown multi-salas (solo "Soles"); edición de niños existentes.
- Animaciones de entrada/salida del modal (el mockup no las define).
- Las demás pantallas del mockup (vincular-padre, resumen-dia, avisos, mi-cuenta, publicaciones, foto, familia-feed).
- Responsive/móvil y dark mode.

## Modelo de datos

Sin datos persistidos nuevos. Estado transitorio del form dentro del client component:

```ts
// estado local en app/components/add-kid-modal.tsx
interface AddKidFormState {
  fullName: string;    // requerido
  birthDate: string;   // "dd/mm/aaaa", requerido
  classroom: string;   // "Soles" (única opción del select)
  allergies: string;   // opcional
  notes: string;       // opcional
}

type AddKidFormErrors = Partial<Record<"fullName" | "birthDate", string>>;
```

`app/data/children.ts` no se modifica — sin persistencia no hay nada que guardar.

## Plan de implementación

1. `app/components/add-kid-modal.tsx`: `"use client"`; botón trigger con los estilos del `<a>` actual; overlay + card centrada (520px, `#FBF4EC`, radius 24px, sombra del mockup); header Cancelar/"Agregar niño"/Guardar; apertura/cierre por trigger, backdrop, Esc y Cancelar; cuerpo vacío. Manual: abrir/cerrar el modal sin errores; `npx tsc --noEmit`.
2. Cuerpo del modal: labels y los 5 campos del mockup con estado controlado `AddKidFormState`; select de SALA con "Soles". Manual: comparar el modal abierto lado a lado con `references/pantallas/agregar-nino.dc.html`.
3. Validación: nombre no vacío tras trim; fecha regex `^\d{2}/\d{2}/\d{4}$` + fecha de calendario real; mensajes inline `#D9583C` con borde rojo; con errores el modal no se cierra; con datos válidos cierra; reset del estado al cerrar. Manual: guardar vacío → 2 errores; `31/02/2025` → error de fecha; `12/03/2022` → cierra.
4. `app/kids/page.tsx` (modificar): reemplazar el `<a>` inerte por `<AddKidModal />`. Manual: `/kids` cerrado idéntico a SPEC 02; el botón abre el modal.
5. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `npm run dev` arranca sin errores y abrir/cerrar el modal desde `/kids` no lanza errores en consola del navegador.
- [x] `/kids` con el modal cerrado es visualmente idéntico a SPEC 02; el botón conserva gradiente, icono y sombra exactos.
- [x] El modal abierto coincide con `references/pantallas/agregar-nino.dc.html`: card centrada max 520px, fondo `#FBF4EC`, borde `#ECE0D0`, radius 24px, fondo de página `#F6ECDF`.
- [x] Header exacto: "Cancelar" izquierda, "Agregar niño" centro (Fredoka 18px), "Guardar" derecha, con borde inferior `#ECE0D0`.
- [x] Campos exactos con sus placeholders: "Ej. Martina López", "dd/mm/aaaa", "Soles" con chevron, "Ej. Maní, Lactosa", "Indicaciones, medicación, contactos…".
- [x] Guardar con el form vacío muestra error inline en nombre y fecha, y el modal no se cierra.
- [x] Guardar con fecha inválida (ej. `31/02/2025`) muestra error de fecha; una fecha válida pasa la validación.
- [x] Guardar con datos válidos cierra el modal; no aparece toast ni ningún niño nuevo en `/kids`.
- [x] Backdrop, Esc y "Cancelar" cierran el modal descartando lo escrito.
- [x] Reabrir el modal muestra los campos vacíos y sin errores (estado reseteado).
- [x] El modal declara `role="dialog"` y `aria-modal="true"`, y el foco va al campo nombre al abrirse.
- [x] Fredoka y Nunito se sirven self-hosted; no hay `<link>` a fonts.googleapis.com en el HTML.
- [x] `npx tsc --noEmit` y `npm run lint` sin errores nuevos en `app/` (los 2 preexistentes de `references/pantallas/support.js` no cuentan).
- [x] `npm run build` compila.

## Decisiones

- **Sí:** modal overlay sobre `/kids` (decisión del usuario) — sustituye la página propia que seguía el mockup como pantalla independiente.
- **No:** página `/kids/add` — descartada por el usuario a favor del modal.
- **Sí:** client component hijo que incluye el trigger — `/kids/page.tsx` permanece server component (decisión del usuario); mínimo impacto.
- **No:** convertir `/kids` entero en client component — perdería el patrón server de SPECs 01–03.
- **Sí:** validación client al guardar, sin persistencia (decisión del usuario) — nombre requerido y fecha `dd/mm/aaaa` real.
- **No:** persistencia (localStorage/BD) — no hay capa de datos; fingiría un alta que no ocurre.
- **No:** toast de confirmación — consistente con SPEC 03 ("no fingir un login que no ocurre"); guardar solo cierra el modal.
- **Sí:** select nativo para SALA con única opción "Soles" (decisión del usuario) — semántico e idéntico al mockup cerrado.
- **No:** dropdown custom con salas inventadas (Lunas, Estrellas…) — sin referencia en ningún mockup.
- **Sí:** input de texto simple para alergias (decisión del usuario) — fiel al mockup.
- **No:** input de tags/chips — no existe en ningún mockup y agrega JS innecesario.
- **Sí:** mensajes inline al intentar Guardar, con Guardar siempre activo (decisión del usuario) — el usuario ve qué falta.
- **No:** Guardar deshabilitado hasta form válido — oculta la causa del bloqueo.
- **Sí:** cierre por backdrop + Esc + Cancelar (decisión del usuario) y reset del form al cerrar.
- **Sí:** accesibilidad mínima (`role="dialog"`, `aria-modal`, autofocus en nombre) — no definida en el mockup pero estándar.
- **No:** animaciones de entrada/salida — el mockup no las define.
- No replicar artefactos del runtime dc (`support.js`, `<template id="__bundler_thumbnail">`).

## Riesgos

| Riesgo                                                             | Mitigación                                                                                                  |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Reemplazar el `<a>` inerte altera el layout del header de `/kids`   | El trigger conserva exactamente los estilos del `<a>` actual; el paso 4 re-verifica `/kids` contra SPEC 02  |
| Listener de Esc/backdrop activos con el modal cerrado               | El efecto de Esc se monta solo con `open=true` y limpia en unmount; el backdrop solo existe renderizado    |
| Validación de fecha acepta fechas imposibles                        | Regex + verificación de calendario real (día válido del mes/año)                                             |

## Lo que **no** está en esta spec

- Persistencia real: el niño guardado no aparece en `/kids` (llega con la BD en otra spec).
- Toast post-guardado; tags de alergias; multi-salas; edición de niños existentes.
- Las demás pantallas del mockup (vincular-padre, resumen-dia, avisos, mi-cuenta, publicaciones, foto, familia-feed).
- Responsive/móvil y dark mode.

Cada una de esas, si llega, va en su propia spec.
