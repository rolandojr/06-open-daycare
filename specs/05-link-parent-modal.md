# SPEC 05 — Modal "Vincular padre" sobre `/kids/[id]`

> **Estado:** Implemented
> **Depende de:** SPEC 02 (kids-management)
> **Fecha:** 2026-12-15
> **Objetivo:** Implementar el modal de vinculación de padre de `references/pantallas/vincular-padre.dc.html` como overlay sobre `/kids/[id]`, disparado por el link "Vincular otro padre", con validación de nombre y email al enviar y sin persistencia real.

## Alcance

**In:**

- `app/components/link-parent-modal.tsx` (nuevo, `"use client"`): trigger "Vincular otro padre" con los estilos exactos del `<a>` actual (avatar dashed 40px con icono +, texto 14.5px weight 800 `#C5503A`); overlay con backdrop sobre toda la página; card max-width 480px, fondo `#FBF4EC`, borde `#ECE0D0`, radius 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, posicionada igual que `add-kid-modal`.
- Header del modal (padding 20px 26px, borde inferior `#ECE0D0`): "Vincular padre" (Fredoka 18px, weight 600), subtítulo "a {firstName} {lastName}" (13px, `#A89A8B`), botón X (34px, radius 10px, bg `#F0E6D8`, color `#94887B`) a la derecha.
- Banner informativo: fondo `#E3ECFB`, radius 14px, icono info stroke `#4E72C8`, texto 13.5px `#3F5694`: "Le enviaremos un correo con un código para que active su cuenta. Solo verá el feed de {firstName}."
- Cuerpo (padding 22px 26px): NOMBRE DEL PADRE/MADRE (input, placeholder "Ej. Diego Fernández"); EMAIL (input type email, placeholder "correo@ejemplo.com"); PARENTESCO: 3 pills flex radius 999px padding 11px weight 800 14px — seleccionada bg `#CCD8F4`, borde `#9FB8EC`, color `#4E72C8`; no seleccionadas bg `#FFFDF9`, borde `#ECE0D0`, color `#6E6359`; "Mamá" preseleccionada y clic alterna la selección.
- Bloque CÓDIGO DE INVITACIÓN: fondo `#FBF1D6`, borde 1.5px dashed `#E6D08A`, radius 16px, padding 18px centrado; label uppercase `#A88526`; código "7K4P9" estático (Fredoka 34px, weight 600, letter-spacing 7px, `#8A7234`); "Vence en 7 días" (13px, `#A88526`).
- Botón "Enviar invitación" full width: gradiente `#F4977E→#EE8164`, radius 14px, padding 14px, weight 800 15.5px, icono send, sombra `0 10px 22px -8px rgba(238,129,100,.7)`.
- Labels uppercase 12px weight 800 letter-spacing .7px color `#94887B`; inputs fondo `#fff`, borde 1.5px `#EADFD0`, radius 14px, padding 13px 16px, font 15px.
- Validación al pulsar "Enviar invitación": nombre requerido (no vacío tras trim); email requerido con formato básico (`^[^\s@]+@[^\s@]+\.[^\s@]+$`); parentesco siempre tiene valor (default "Mamá").
- Errores inline: mensaje `#D9583C` (token `accent`) bajo el campo + borde rojo del input; recalculados en cada intento de enviar y al editar un campo que ya mostraba error (patrón SPEC 04).
- Éxito: cierra el modal sin feedback (sin toast, sin cambios en PADRES VINCULADOS).
- Cierre: X, backdrop y Esc cierran descartando lo escrito; estado reseteado al cerrar (reabrir muestra campos limpios, "Mamá" seleccionada, sin errores).
- Accesibilidad mínima: `role="dialog"`, `aria-modal="true"`, autofocus en el campo nombre al abrir; listener de Esc montado solo con el modal abierto.
- Modificación de `app/kids/[id]/page.tsx`: `<a>` inerte "Vincular otro padre" → `<LinkParentModal childFirstName={child.firstName} childLastName={child.lastName} />`; el resto de la página sin cambios.

**Out of scope (specs futuras):**

- Persistencia real: el padre invitado no aparece en "PADRES VINCULADOS"; sin toast de confirmación.
- Generación real de códigos de invitación y envío de correo.
- Lado familia: activación de la cuenta desde la invitación, familia-feed, familia-cuenta.
- Badge "VINCULAR" de los cards de `/kids` — queda decorativo/inerte.
- Animaciones de entrada/salida del modal (el mockup no las define).
- Las demás pantallas del mockup (resumen-dia, avisos, mi-cuenta, crear/detalle publicación, foto).
- Responsive/móvil y dark mode.

## Modelo de datos

Sin datos persistidos nuevos; `app/data/children.ts` y `app/data/auth.ts` no se modifican. Estado transitorio del form dentro del client component:

```ts
// estado local en app/components/link-parent-modal.tsx
type ParentRole = "Mamá" | "Papá" | "Tutor/a";

interface LinkParentFormState {
  parentName: string; // requerido
  email: string;      // requerido, formato básico
  role: ParentRole;   // "Mamá" (preseleccionada)
}

type LinkParentFormErrors = Partial<Record<"parentName" | "email", string>>;

// props desde /kids/[id]
interface LinkParentModalProps {
  childFirstName: string; // subtítulo "a {nombre}" y banner "feed de {nombre}"
  childLastName: string;
}
```

El código "7K4P9" y el copy "Vence en 7 días" son artefactos demo del mockup, renderizados inline (mismo criterio que la contraseña demo de SPEC 03).

## Plan de implementación

1. `app/components/link-parent-modal.tsx`: `"use client"`; trigger con los estilos del `<a>` actual; overlay + card (480px, `#FBF4EC`, radius 24px, sombra del mockup); header con título, subtítulo dinámico y X; apertura/cierre por trigger, backdrop, Esc y X. Manual: abrir/cerrar sin errores; `npx tsc --noEmit`.
2. Cuerpo del modal: banner info dinámico, inputs controlados `LinkParentFormState`, 3 pills de parentesco (default "Mamá"), bloque de código estático y botón "Enviar invitación". Manual: comparar lado a lado con `references/pantallas/vincular-padre.dc.html`.
3. Validación: nombre no vacío tras trim; email con regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`; mensajes inline `#D9583C` con borde rojo; con errores el modal no se cierra; con datos válidos cierra; reset al cerrar. Manual: enviar vacío → 2 errores; `correo@` → error de email; datos válidos → cierra.
4. `app/kids/[id]/page.tsx` (modificar): reemplazar el `<a>` inerte por `<LinkParentModal />` con las props del child. Manual: `/kids/1` cerrado idéntico a SPEC 02; subtítulo "a Mateo Fernández" en `/kids/1` y "a Sofía Méndez" en `/kids/2`.
5. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `npm run dev` arranca sin errores y abrir/cerrar el modal desde `/kids/1` no lanza errores en consola del navegador.
- [x] `/kids/1` con el modal cerrado es visualmente idéntico a SPEC 02; el trigger conserva avatar dashed y texto "Vincular otro padre" en `#C5503A`.
- [x] El modal abierto coincide con `references/pantallas/vincular-padre.dc.html`: card max 480px, fondo `#FBF4EC`, borde `#ECE0D0`, radius 24px, sombra del mockup.
- [x] Header exacto: "Vincular padre" (Fredoka 18px), subtítulo "a Mateo Fernández" en `/kids/1` y "a Sofía Méndez" en `/kids/2`, X con bg `#F0E6D8` que cierra el modal.
- [x] Banner azul `#E3ECFB` con el texto exacto del mockup, terminado en "Solo verá el feed de Mateo." en `/kids/1` (dinámico por niño).
- [x] Campos con placeholders exactos: "Ej. Diego Fernández" y "correo@ejemplo.com".
- [x] Pills de parentesco: "Mamá" preseleccionada con estilos activos (bg `#CCD8F4`, borde `#9FB8EC`, color `#4E72C8`); "Papá" y "Tutor/a" inactivas; clic alterna la selección.
- [x] Bloque de código: fondo `#FBF1D6`, borde dashed `#E6D08A`, "7K4P9" (Fredoka 34px, letter-spacing 7px) y "Vence en 7 días".
- [x] Enviar con el form vacío muestra error inline en nombre y email, y el modal no se cierra.
- [x] Enviar con email sin formato válido (ej. `correo@`) muestra error de email; un email válido pasa la validación.
- [x] Enviar con datos válidos cierra el modal; no aparece toast ni ningún padre nuevo en PADRES VINCULADOS.
- [x] Backdrop, Esc y X cierran el modal descartando lo escrito.
- [x] Reabrir el modal muestra los campos vacíos, "Mamá" preseleccionada y sin errores (estado reseteado).
- [x] El modal declara `role="dialog"` y `aria-modal="true"`, y el foco va al campo nombre al abrirse.
- [x] Fredoka y Nunito se sirven self-hosted; no hay `<link>` a fonts.googleapis.com en el HTML.
- [x] `npx tsc --noEmit` y `npm run lint` sin errores nuevos en `app/` (los 2 preexistentes de `references/pantallas/support.js` no cuentan).
- [x] `npm run build` compila.

## Decisiones

- **Sí:** modal overlay sobre `/kids/[id]` (decisión del usuario) — el X del mockup apunta a perfil-nino; sustituye el link inerte como SPEC 04 con "Agregar niño".
- **No:** página independiente — rompe el patrón de SPEC 04 y el mockup no define chrome de página.
- **Sí:** pills interactivas con "Mamá" preseleccionada (decisión del usuario) — fiel al estado del mockup; siempre hay valor, sin error de parentesco.
- **No:** pills estáticas o preselección obligatoria — el form no representaría una elección real / exigiría un error que ningún mockup define.
- **Sí:** código "7K4P9" estático (decisión del usuario) — mismo valor que muestra el mockup; inline en el componente como artefacto demo.
- **No:** código aleatorio por apertura — fingiría una generación que no persiste; diverge de SPEC 03.
- **Sí:** "Enviar invitación" valida y cierra sin persistencia ni toast (decisión del usuario) — consistente con SPEC 03/04 ("no fingir" acciones).
- **No:** agregar el padre como PENDIENTE a la lista — requeriría estado compartido client↔server que no existe.
- **Sí:** subtítulo y banner derivados del child vía props (decisión del usuario) — el modal sirve a cualquier `/kids/[id]`, no solo a Mateo.
- **Sí:** validación de email con regex básica `^[^\s@]+@[^\s@]+\.[^\s@]+$` — suficiente para demo, sin RFC completo.
- **Sí:** overlay centrado igual que `add-kid-modal` — el wrapper `flex-start` de ambos mockups es artefacto del runtime dc; SPEC 04 ya normalizó el overlay centrado.
- **Sí:** cierre por X + backdrop + Esc y reset del form al cerrar — patrón SPEC 04.
- **Sí:** accesibilidad mínima (`role="dialog"`, `aria-modal`, autofocus en nombre) — no definida en el mockup pero estándar.
- **No:** animaciones de entrada/salida — el mockup no las define.
- No replicar artefactos del runtime dc (`support.js`, `<template id="__bundler_thumbnail">`).

## Riesgos

| Riesgo                                                          | Mitigación                                                                                                            |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Reemplazar el `<a>` inerte altera la card PADRES VINCULADOS      | El trigger conserva exactamente los estilos del `<a>` actual; el paso 4 re-verifica `/kids/[id]` contra SPEC 02        |
| Listener de Esc/backdrop activos con el modal cerrado            | El efecto de Esc se monta solo con `open=true` y limpia en unmount; el backdrop solo existe renderizado (patrón SPEC 04) |
| Validación de email demasiado estricta rechaza correos válidos  | La regex solo exige `algo@algo.algo`; sin reglas RFC                                                                  |

## Lo que **no** está en esta spec

- Persistencia real: el padre invitado no aparece en PADRES VINCULADOS (llega con la BD en otra spec).
- Toast post-envío; generación real de códigos; envío de correo.
- Lado familia (activar cuenta desde la invitación, familia-feed, familia-cuenta).
- Badge "VINCULAR" de los cards de `/kids`.
- Las demás pantallas del mockup (resumen-dia, avisos, mi-cuenta, publicaciones, foto).
- Responsive/móvil y dark mode.

Cada una de esas, si llega, va en su propia spec.
