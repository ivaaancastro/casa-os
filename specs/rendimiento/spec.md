# Spec — Rendimiento (Fase 2)

**Feature:** `rendimiento`
**Rama:** `perf/rendimiento`
**Estado:** pendiente de aprobación

## Objetivo

Reducir bundle y latencia en móvil, eliminar N+1 y queries sin límite, añadir
índices y mejorar la estabilidad de render (SSR, memoización), sin cambiar la
funcionalidad ni la UX existente.

## Requisitos funcionales

### R1 — Code-split TipTap

- `NoteEditor` debe cargar `@tiptap/*` de forma dinámica (`next/dynamic`,
  `ssr: false`) para que no entre en el bundle inicial de `/notas`.
- Mientras carga, mostrar un placeholder (skeleton/spinner) accesible.
- El editor debe seguir funcionando idéntico (mismas extensiones, mismas
  props).

### R2 — libsodium

- Evaluar si `libsodium-wrappers` (no sumo) cubre las APIs usadas:
  `crypto_pwhash` (Argon2id), `crypto_kdf_derive_from_key`, `crypto_aead_*`,
  `crypto_box_seal/open`, `crypto_box_keypair`, `randombytes_buf`, `memzero`,
  `from_string/to_string`, base64 helpers.
- Si todas están en la build estándar, cambiar la importación a
  `libsodium-wrappers` (más ligera) y actualizar `package.json`.
- Si alguna API es sumo-only, mantener sumo pero cargar el módulo con dynamic
  import al desbloquear la bóveda (no en el bundle inicial de `/cuentas`).
- En cualquier caso, `VaultCrypto` no debe importarse estáticamente desde el
  entry de `/cuentas`.

### R3 — Prefetch de suscripciones en dispatch

- En `POST /api/reminders/dispatch`, sustituir el `pushSubscription.findMany`
  por evento por una única query que obtenga todas las suscripciones activas
  (con su usuario) una vez, y filtrar en memoria por `targetUserId`.
- Resultado idéntico (mismos destinatarios, mismos payloads).

### R4/R6 — Paginación y rango por defecto

- `GET /api/notes`: aceptar `take` (default 100, max 500) y `cursor` (id).
  Respuesta `{ notes, nextCursor }`.
- `GET /api/devices`: idem (default 200).
- `GET /api/events`: si no se pasan `from`/`to`, aplicar rango por defecto
  (últimos 30 días + próximos 90 días). Mantener el comportamiento cuando se
  pasan.
- Las páginas server-rendered (`notas`, `devices`) usan un límite razonable
  (100/200) y no cargan todo; documentar que la paginación completa en UI
  (cargar más) queda como follow-up si el volumen lo requiere.

### R5 — Dashboard con agregados

- `src/app/page.tsx` debe usar `_count` y `aggregate({ _max: { lastSeen } })`
  en vez de cargar todos los devices. Calcular `onlineCount`/`totalDevices`/
  `lastSeen` a partir de los agregados.

### R7/R8/R9 — Batch

- R9: status de cuentas: paralelizar las queries independientes con
  `Promise.all`.
- R7: audit writes en bucle → `createMany`.
- R8: recovery upsert en bucle → `createMany`/transacción batch.
- Si el cambio es invasivo, documentar como follow-up sin bloquear.

### R10 — Índices (migración)

Añadir a `prisma/schema.prisma` y una migración:
- `Note`: `@@index([authorId])`, `@@index([type])`, `@@index([createdAt])`,
  composite `@@index([type, createdAt])`.
- `Device`: `@@index([ownerId])`, `@@index([online])`.
- `Event`: `@@index([ownerId])`, `@@index([createdById])`,
  `@@index([reminderMinutes])`, composite `@@index([start, end])`.
- `Account` (NextAuth): `@@index([userId])`.
- `Session`: `@@index([userId])`.
- `VaultAccount`: `@@index([ownerId, updatedAt])` (ya tiene ownerId y updatedAt
  por separado; añadir composite).
- `VaultAccountKey`: ya tiene userId y unique(accountId,userId).

### R11 — useIsMobile SSR-safe

- Inicializar con `undefined`/`null` hasta hidratar; exponer `isMobile` y un
  flag `hydrated` (o devolver `null` inicial).
- Los consumidores (`NotesLayout`, `CalendarApp`) deben renderizar un
  placeholder hasta hidratar, evitando el doble montaje del árbol pesado.
- Evitar mismatch de hidratación (React warning).

### R12/R13 — Memoización

- `Toolbar` envuelto en `React.memo`.
- `sharedProps` en `NotesLayout` con `useMemo`.

### R15/R16 — Tests y cobertura

- `vitest.config.ts`: `testTimeout: 15000` (o 30000) para tests de bcrypt.
- Añadir `@vitest/coverage-v8` (dev) y script `test:coverage` con umbral
  `lines: 60` para `src/lib` (informativo, no bloqueante en CI inicialmente).

### R17/R18 — Evaluación (sin cambio por defecto)

- R17: mantener `force-dynamic` en páginas privadas (datos por usuario);
  documentar que `revalidate` no aplica. Sin cambio.
- R18: no introducir SWR/React Query (over-engineering para el tamaño actual);
  documentar decisión. Sin cambio.

### R19 — Diálogos dinámicos

- `AccountDialog`, `ShareDialog`, `VaultSettings`, `EventPanel` cargados con
  `next/dynamic` en sus páginas/componentes padre.

## Requisitos no funcionales

- Lint, typecheck, test, build en verde.
- Sin regresiones funcionales (tests existentes pasan).
- Bundle `/notas` first load < 200 kB; `/cuentas` < 250 kB (objetivo).
- Migración de índices aplicable con `prisma migrate deploy`.

## Criterios de aceptación

1. `npm run lint && npm run typecheck && npm run test && npm run build` en verde.
2. Build muestra reducción de bundle en `/notas` y `/cuentas`.
3. Tests existentes (443) siguen pasando; nuevos tests para paginación si se
   añaden.
4. `prisma migrate` genera la migración de índices.
5. Verificación visual en Chrome DevTools 390×844 (notas, cuentas, calendario,
   dashboard).
6. `docs:check` en verde tras el cierre.

## Fuera de alcance

- Cambios de UX/copy (Fase 3).
- Cambios visuales (Fase 4).
- Dependencias breaking zod/next/vitest (Fase 5).
- Paginación completa en UI ("cargar más") — follow-up.