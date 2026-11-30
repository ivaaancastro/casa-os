# Plan — Rendimiento (Fase 2)

**Feature:** `rendimiento`
**Rama:** `perf/rendimiento`
**Base:** `main` (tras cierre de `seguridad-operativa`, PR #66)
**Roadmap:** `specs/auditoria-total/auditoria.md` §5 Fase 2

## Contexto

Tras Fase 0 y Fase 1, la app es accesible y segura. La deuda restante de
rendimiento es la principal causa de lentitud en móvil: bundle de `/notas`
(255 kB) y `/cuentas` (298 kB), queries sin paginación, N+1 en el dispatch
de recordatorios, índices FK ausentes, doble montaje por `useIsMobile`,
re-renders por keystroke y falta de cobertura.

## Enfoque técnico

1. **Code-splitting agresivo en cliente:**
   - `NoteEditor` carga TipTap con `next/dynamic` (`ssr: false`).
   - `VaultCrypto` (libsodium) se importa de forma dinámica al desbloquear;
     evaluar `libsodium-wrappers` (no sumo) si no se usan APIs sumo-only.
   - Diálogos pesados (`AccountDialog`, `ShareDialog`, `VaultSettings`,
     `EventPanel`) con `next/dynamic`.

2. **Prefetch en dispatch:** una única query de suscripciones activas + join
   en memoria por `targetUserId`.

3. **Paginación defensiva:** `take`/cursor en APIs de notes, devices, events;
   rango por defecto en events GET (últimos 30 días + próximos 90) cuando no
   se pasan `from/to`. Límite razonable en páginas server-rendered.

4. **Dashboard:** `_count` y `aggregate max(lastSeen)` en vez de cargar todos
   los devices.

5. **Índices:** migración con FK/composite para Note, Device, Event, Account,
   Session, VaultAccount, VaultAccountKey.

6. **SSR-safe `useIsMobile`:** placeholder hasta hidratar para evitar doble
   montaje de árboles pesados.

7. **Memoización:** `React.memo` en `Toolbar`, `useMemo` para `sharedProps`.

8. **Tests:** subir `testTimeout` (bcrypt coste 12) y añadir
   `@vitest/coverage-v8` con umbral en `src/lib`.

9. **Evaluaciones (sin cambio por defecto):** revalidate/tagged cache (R17)
   y SWR (R18) — se documenta la decisión de no introducirlos (datos privados
   por usuario; coste de invalidación > beneficio).

## Dependencias

- No se añaden dependencias nuevas salvo `@vitest/coverage-v8` (dev).
- La migración de índices requiere `prisma migrate dev` (local) / deploy (prod).
- No se toca auth ni seguridad (Fase 1 cerrada).

## Riesgos

- Code-splitting de TipTap puede romper el editor si el dynamic import falla
  en SSR; mitigación: `ssr: false` + fallback de carga.
- Cambiar libsodium sumo → standard rompe si se usan APIs sumo-only
  (`crypto_pwhash` con límites altos, `crypto_box_seal` está en standard).
  Verificar uso antes.
- Paginación puede ocultar datos en UI si no se ajusta el cliente; mitigación:
  límites generosos (100) y mantener el comportamiento actual para listas
  pequeñas.
- Migración de índices en producción puede tardar; usar `CREATE INDEX
  CONCURRENTLY` vía migración manual si la tabla es grande (no aplica ahora,
  tablas pequeñas).

## Estimación

3–5 días. Entregable: PR `perf/rendimiento` con build + Lighthouse (< 200 kB
first load en `/notas` y `/cuentas`).