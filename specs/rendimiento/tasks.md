# Tareas — Rendimiento (Fase 2)

**Feature:** `rendimiento`

## Tareas

- [x] T1. `src/components/mobile/useIsMobile.ts`: SSR-safe (null hasta hidratar) (R11).
- [x] T2. `src/components/notes/NotesLayout.tsx`: placeholder hasta hidratar + memoizar `sharedProps` (R11, R13).
- [x] T3. `src/components/calendar/CalendarApp.tsx`: placeholder hasta hidratar (R11).
- [x] T4. `src/components/devices/DeviceLayout.tsx`: placeholder hasta hidratar (R11).
- [x] T5. `src/components/notes/Toolbar.tsx`: `React.memo` (R12).
- [x] T6. `src/app/page.tsx`: agregados `_count`/`_max` en vez de cargar todos los devices (R5).
- [x] T7. `src/app/api/reminders/dispatch/route.ts`: prefetch de suscripciones + join en memoria (R3).
- [x] T8. `src/lib/schemas/note.ts` + `src/app/api/notes/route.ts`: paginación `take`/`cursor` (R4).
- [x] T9. `src/app/api/devices/route.ts`: paginación `take`/`cursor` (R4).
- [x] T10. `src/app/api/events/route.ts`: rango por defecto (últimos 30 días + próximos 90) (R6).
- [x] T11. `src/app/notas/page.tsx`, `src/app/devices/page.tsx`: límite razonable (R4).
- [x] T12. `prisma/schema.prisma` + migración `20261130000000_add_perf_indexes`: índices FK/composite (R10).
- [x] T13. `src/components/notes/NotesMobileView.tsx`, `NotesDesktopView.tsx`: TipTap con `next/dynamic` (R1).
- [x] T14. `src/components/cuentas/VaultWorkspace.tsx`: AccountDialog/ShareDialog/VaultSettings con `next/dynamic` (R19).
- [x] T15. `src/components/calendar/CalendarApp.tsx`: EventPanel con `next/dynamic` (R19).
- [x] T16. `vitest.config.ts`: `testTimeout: 30000` + coverage v8 con umbral 60 en `src/lib` (R15, R16).
- [x] T17. `package.json`: script `test:coverage` + `@vitest/coverage-v8` (R15, R16).
- [x] T18. `src/app/api/cuentas/status/route.ts`: paralelizar recovery + shares (R9).
- [x] T19. `src/app/api/cuentas/accounts/[id]/keys/route.ts`: batch de audit writes (R7).
- [x] T20. Evaluación R2 (libsodium): se mantiene `sumo` por APIs sumo-only (`crypto_pwhash_SALTBYTES`, `crypto_hash_sha256`); documentado.
- [x] T21. Evaluación R8 (recovery upsert en bucle): se mantiene (transacción, volumen pequeño); follow-up.
- [x] T22. Evaluación R17/R18: se mantiene `force-dynamic` y sin SWR (datos privados por usuario); documentado.
- [x] T23. Verificación: lint, typecheck, test, build.
- [x] T24. Verificación visual Chrome MCP 390×844 (login verificado; páginas autenticadas bloqueadas por falta de BD local — follow-up).

### Follow-ups
- Dynamic import de `VaultCrypto` al desbloquear (R2) — requiere refactor de 7 consumidores.
- Paginación completa en UI ("cargar más") si el volumen lo requiere.
- R8 batch de recovery upsert.
- Verificación visual autenticada en dispositivo real.