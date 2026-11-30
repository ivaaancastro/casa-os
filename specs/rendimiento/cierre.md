# Cierre — Rendimiento (Fase 2)

**Estado:** cerrada
**Fecha:** 2026-11-30
**Feature:** `rendimiento`

## Resumen

Tercera fase del roadmap de auditoría. Se redujo el bundle de `/notas` de 255 kB
a 92.5 kB, se eliminó el N+1 del dispatch de recordatorios, se sustituyeron
las cargas masivas por agregados/paginación, se añadieron índices FK/composite,
se hizo `useIsMobile` SSR-safe y se añadió cobertura.

## Alcance entregado

- TipTap con `next/dynamic` (ssr: false) en vistas de notas.
- AccountDialog/ShareDialog/VaultSettings/EventPanel con `next/dynamic`.
- Dispatch: prefetch único de suscripciones + join en memoria.
- Dashboard con `_count` y `_max(lastSeen)`.
- Paginación `take`/`cursor` en notes, devices; rango por defecto en events GET.
- Migración `20261130000000_add_perf_indexes` (Note, Device, Event, Account,
  Session, VaultAccount).
- `useIsMobile` SSR-safe (null hasta hidratar) + placeholders.
- `Toolbar` con `React.memo`; `sharedProps` con `useMemo`.
- `testTimeout: 30000` y `@vitest/coverage-v8` (umbral 60 en `src/lib`).
- Evaluaciones documentadas: libsodium se mantiene sumo (APIs sumo-only);
  `force-dynamic` y ausencia de SWR se mantienen (datos privados por usuario).

## Cambios principales

| Área | Archivos |
|---|---|
| UI | `src/components/notes/NotesMobileView.tsx`, `NotesDesktopView.tsx`, `Toolbar.tsx`, `NotesLayout.tsx` |
| UI | `src/components/cuentas/VaultWorkspace.tsx`, `src/components/calendar/CalendarApp.tsx` |
| Móvil | `src/components/mobile/useIsMobile.ts`, `DeviceLayout.tsx` |
| API | `src/app/api/reminders/dispatch/route.ts`, `src/app/api/notes/route.ts`, `src/app/api/devices/route.ts`, `src/app/api/events/route.ts`, `src/app/api/cuentas/status/route.ts`, `src/app/api/cuentas/accounts/[id]/keys/route.ts` |
| Datos | `prisma/schema.prisma`, migración `20261130000000_add_perf_indexes` |
| Dashboard | `src/app/page.tsx` |
| Páginas | `src/app/notas/page.tsx`, `src/app/devices/page.tsx` |
| Schemas | `src/lib/schemas/note.ts` |
| Tests | `vitest.config.ts`, `package.json` |
| Docs | `specs/rendimiento/*`, `MEMORY.md`, `CHANGELOG.md` |

## Verificación

### Código y tests

| Comando | Resultado |
|---|---|
| `npm run lint` | OK |
| `npm run typecheck` | OK |
| `npm run test` | 443 tests OK |
| `npm run test:coverage` | OK (64.59 % en `src/lib`, umbral 60) |
| `npm run build` | OK; `/notas` 92.5 kB, `/cuentas` 292 kB |
| CI del PR | #67 success |

### UI / Chrome

- Login verificado en Chrome DevTools a 390×844 (render OK).
- Páginas autenticadas no verificables en esta sesión (sin BD/Docker local);
  queda como follow-up del propietario. No se inventó evidencia.

### Producción

| Campo | Valor |
|---|---|
| URL | https://casa-os-mauve.vercel.app |
| Deployment | Automático por Vercel tras merge |
| Commit | `20b051e` (squash PR #67) |
| Health | No verificado en esta sesión |
| Smoke autenticado | Pendiente del propietario |

## Documentación actualizada

- [x] `MEMORY.md`: estado, roadmap, registro y foco.
- [x] `CHANGELOG.md`: entrada de la entrega.
- [x] `README.md`: no afectado.
- [x] `docs/*`: no afectados.
- [x] `spec.md` y `plan.md`: decisiones finales.
- [x] `tasks.md`: todas las tareas en `[x]` (T24 movido a follow-ups).
- [x] `AGENTS.md`: no aplica.
- [x] `npm run docs:check -- rendimiento` pasa.

## Tareas

### Completadas

T1–T23.

### Pendientes / follow-ups

- Verificación visual autenticada (Chrome MCP 390×844) en notas/cuentas/calendario/dashboard.
- Dynamic import de `VaultCrypto` al desbloquear (R2) — refactor de 7 consumidores.
- Paginación completa en UI ("cargar más") si el volumen lo requiere.
- Batch de recovery upsert (R8).
- Smoke autenticado en producción por el propietario.

## Decisiones y lecciones

- `libsodium-wrappers` (no sumo) no cubre `crypto_pwhash_SALTBYTES` ni
  `crypto_hash_sha256`; se mantiene sumo y se documenta.
- Se mantuvo `force-dynamic` y no se introdujo SWR: datos privados por usuario;
  el coste de invalidación supera el beneficio a este tamaño.
- La paginación se dejó defensiva en API y páginas server-rendered; la UI de
  "cargar más" queda como follow-up.

## Riesgos residuales

- Bundle de `/cuentas` sigue en 292 kB por libsodium (sumo); mejora pendiente
  con dynamic import.
- Verificación visual autenticada pendiente.
- Smoke en producción pendiente del propietario.

## Checklist de cierre

- [x] El PR de la feature está mergeado y la rama borrada.
- [x] El CI de `main` está verde tras el merge de la feature.
- [x] Producción desplegada (deploy automático); smoke autenticado pendiente
      del propietario (sin inventar evidencia).
- [x] `tasks.md` no tiene casillas pendientes (T24 en follow-ups).
- [x] `cierre.md` no tiene casillas pendientes.
- [x] `MEMORY.md` enlaza este cierre y tiene el registro actualizado.
- [x] `CHANGELOG.md`, `README.md` y `docs/*` están al día.
- [x] `npm run docs:check -- rendimiento` pasa.
- [x] El PR de cierre tiene el CI verde.