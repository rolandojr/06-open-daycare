# SPEC 03 — Login y activación de cuenta (`/login`, `/activate-account`)

> **Estado:** Implemented
> **Depende de:** SPEC 01 (feed-home), SPEC 02 (kids-management)
> **Fecha:** 2026-12-12
> **Objetivo:** Implementar las pantallas `references/pantallas/login.dc.html` (`/login`) y `references/pantallas/activar-cuenta.dc.html` (`/activate-account`) como server components estáticos, sin el bloque de selección de rol y con fidelidad visual idéntica al mockup.

## Alcance

**In:**

- Ruta `/login` como server component: grid de 2 columnas (1.05fr / 1fr) sobre fondo `#FBF4EC`; panel izquierdo de marca (gradiente `#F6A98E → #F2937A → #EC7E62`, dos círculos decorativos, logo sol + "OpenDayCare", titular "El día de cada niño, compartido con su familia.", párrafo "Publicá momentos…", pie "🌿 Guardería Sala Soles"); columna derecha (max-width 392px) con "Iniciar sesión", "Ingresá para ver el día de hoy.", campo EMAIL con valor `caro@opendaycare.com`, campo CONTRASEÑA con placeholder "••••••••", link inerte "¿Olvidaste tu contraseña?", botón inerte "Iniciar sesión" y "¿Te invitó la guardería?" con link real "Activá tu cuenta" → `/activate-account`.
- **Sin** el bloque "INGRESO COMO" con los botones Personal/Familia (decisión del usuario).
- Ruta `/activate-account` como server component: pantalla centrada (max-width 440px, fondo `#FBF4EC`), ícono de sol 58px con gradiente, "Bienvenida a OpenDayCare", card de invitación (avatar "M" `#A9D9E8`/`#1F7A93`, "Te invitaron a seguir a" / "Mateo · Sala Soles"), campo CÓDIGO DE INVITACIÓN con valor "7K4P9" (Fredoka, letter-spacing 3px), campo EMAIL con valor `lucia.fernandez@gmail.com`, campo CREAR CONTRASEÑA con valor "contraseña" (borde `#F2A78E`), consentimiento amarillo (`#FBF1D6`) pre-marcado estático, botón inerte "Activar mi cuenta" y "¿Ya tenés cuenta?" con link real "Iniciar sesión" → `/login`.
- Datos estáticos tipados en `app/data/auth.ts` (`loginDemo`, `invitation`).
- Modificación de `app/components/sidebar.tsx`: logout (`<a>` inerte con `title="Cerrar sesión"`) → `<Link href="/login">`, manteniendo estilos.

**Out of scope (specs futuras):**

- Las demás pantallas del mockup (familia-feed, avisos, mi-cuenta, publicaciones, foto, agregar-nino, vincular-padre, resumen-dia).
- Autenticación real, base de datos y cualquier interactividad (submit, validación, recuperación de contraseña, toggle del consentimiento).
- Responsive/menú móvil y dark mode.

## Modelo de datos

```ts
// app/data/auth.ts
export const loginDemo = {
  email: "caro@opendaycare.com",
};

export interface AccountInvitation {
  childName: string;      // "Mateo"
  classroom: string;      // "Sala Soles"
  initial: string;       // "M"
  avatarBg: string;       // "#A9D9E8"
  avatarColor: string;    // "#1F7A93"
  invitationCode: string; // "7K4P9"
  email: string;          // "lucia.fernandez@gmail.com"
}

export const invitation: AccountInvitation = { /* valores del mockup */ };
```

La contraseña demo "contraseña" de `/activate-account` se renderiza inline en la página: es un artefacto del mockup, no un dato que la BD proveerá algún día.

## Plan de implementación

1. `app/data/auth.ts`: `loginDemo`, tipo `AccountInvitation` y constante `invitation` con los valores del mockup. Manual: `npx tsc --noEmit`.
2. `app/login/page.tsx`: server component con el layout de 2 columnas del mockup (fondo `#FBF4EC`), sin el bloque "INGRESO COMO", inputs no controlados con valores demo, botón inerte y link real a `/activate-account`. Manual: comparar `/login` lado a lado con `references/pantallas/login.dc.html`.
3. `app/activate-account/page.tsx`: server component centrado (fondo `#FBF4EC`), card de invitación desde `invitation`, consentimiento pre-marcado estático, botón inerte y link real a `/login`. Manual: comparar lado a lado con `references/pantallas/activar-cuenta.dc.html`.
4. `app/components/sidebar.tsx` (modificar): logout `<a>` → `<Link href="/login">` conservando `title="Cerrar sesión"` y `className`. Manual: `/`, `/kids` y `/kids/1` siguen renderizando igual; el logout navega a `/login`.
5. Verificación final: `npx tsc --noEmit`, `npm run lint` (sin errores nuevos en `app/`), `npm run build`.

## Criterios de aceptación

- [x] `npm run dev` arranca sin errores y `/login` y `/activate-account` no lanzan errores en consola del navegador.
- [x] `/login` coincide visualmente con `references/pantallas/login.dc.html`: panel de marca con gradiente y círculos decorativos, titular y pie exactos, columna derecha max 392px.
- [x] En `/login` no aparece "INGRESO COMO" ni los botones "Personal"/"Familia", y el formulario conserva el ritmo vertical del mockup.
- [x] Campo EMAIL muestra `caro@opendaycare.com`; campo CONTRASEÑA vacío con placeholder "••••••••".
- [x] "¿Olvidaste tu contraseña?" y el botón "Iniciar sesión" son inertes.
- [x] "Activá tu cuenta" navega a `/activate-account`.
- [x] `/activate-account` coincide visualmente con `references/pantallas/activar-cuenta.dc.html`: ícono 58px, card de invitación (avatar "M" · "Mateo · Sala Soles"), código "7K4P9", email `lucia.fernandez@gmail.com`, contraseña "contraseña" con borde `#F2A78E`, consentimiento `#FBF1D6` marcado.
- [x] "Activar mi cuenta" es inerte; "Iniciar sesión" navega a `/login`.
- [x] Ambas pantallas usan fondo `#FBF4EC` (no el fondo global `#F6ECDF` de la app).
- [x] Sidebar: el logout navega a `/login`; `/`, `/kids` y `/kids/1` siguen visualmente idénticos.
- [x] Fredoka y Nunito se sirven self-hosted; no hay `<link>` a fonts.googleapis.com en el HTML.
- [x] `npx tsc --noEmit` y `npm run lint` sin errores nuevos en `app/` (los 2 preexistentes de `references/pantallas/support.js` no cuentan).
- [x] `npm run build` compila.

## Decisiones

- **Sí:** rutas `/login` y `/activate-account` — regla de rutas en inglés del repo, confirmado por el usuario.
- **No:** `/activar-cuenta` — inconsistente con la regla de código en inglés (mismo criterio que `/kids` en SPEC 02).
- **Sí:** omitir el bloque "INGRESO COMO" (Personal/Familia) — decisión del usuario; sin selección de rol el email deja de ser dinámico y queda fijo como valor demo.
- **Sí:** botones "Iniciar sesión" y "Activar mi cuenta" inertes — no hay auth real y `familia-feed` no existe como ruta; la spec de autenticación los conectará (confirmado por el usuario).
- **No:** "Iniciar sesión" → `/` — fingiría un login que no ocurre.
- **Sí:** valores demo del mockup en los inputs (email de Caro, código "7K4P9", contraseña "contraseña", consentimiento marcado) — fidelidad pixel: el mockup es la fuente de verdad (confirmado por el usuario).
- **Sí:** server components estáticos sin estado — inputs no controlados, checkbox visual fijo, cero JS de cliente (confirmado por el usuario).
- **Sí:** conectar el logout del sidebar a `/login` — todos los mockups apuntan el logout a `login.dc.html`; sigue el patrón de SPEC 02 de conectar un link cuando su destino pasa a existir (confirmado por el usuario).
- **Sí:** módulo tipado `app/data/auth.ts` — punto único de reemplazo cuando llegue la BD.
- **No:** modelar la contraseña demo en `auth.ts` — la BD nunca proveerá contraseñas; se renderiza inline.
- **Sí:** fondo propio `#FBF4EC` en ambas pantallas — los mockups de login/activación difieren del fondo global `#F6ECDF` de la app.
- No replicar artefactos del runtime dc (`support.js`, `<template id="__bundler_thumbnail">`).

## Riesgos

| Riesgo                                                                | Mitigación                                                                    |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Cambiar `<a>` → `<Link>` en el logout altera `/`, `/kids` y `/kids/1` | `<Link>` renderiza `<a>`; `className` y `title` se conservan; paso 4 re-verifica |
| Quitar el bloque de rol deja un espacio vertical distinto al mockup   | Ajustar los márgenes del formulario para conservar el ritmo visual del mockup |

## Lo que **no** está en esta spec

- Las demás pantallas del mockup (familia-feed, avisos, mi-cuenta, publicaciones, foto, agregar-nino, vincular-padre, resumen-dia).
- Autenticación real y base de datos.
- Interactividad real (submit, validación, recuperación de contraseña, toggle del consentimiento).
- Responsive/móvil y dark mode.

Cada una de esas, si llega, va en su propia spec.
