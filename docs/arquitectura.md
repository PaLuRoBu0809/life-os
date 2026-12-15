# Arquitectura

Revisado el 2026-12-04. Decisiones: ADR 0001–0014.

## Vista general

```mermaid
flowchart LR
  subgraph Dispositivo["Teléfono y PC"]
    PWA["PWA React + Vite<br/>service worker: caché, push, cola offline"]
  end
  subgraph Vercel
    Estatico["web/dist (estático)"]
  end
  subgraph Supabase
    Auth["Auth<br/>Google · enlace mágico"]
    DB[("PostgreSQL + RLS")]
    RT["Realtime"]
    Cron["pg_cron<br/>cada minuto / cada noche"]
    EF["Edge Functions<br/>recordatorios · ia-lote · coach · exportar · material"]
  end
  Push["Servicio push del navegador<br/>FCM · APNs"]
  OR["OpenRouter :free"]

  Estatico --> PWA
  PWA -- "sesión" --> Auth
  PWA -- "lee/escribe (RLS)" --> DB
  RT -- "cambios" --> PWA
  PWA -- "invoca (JWT)" --> EF
  Cron --> EF
  EF --> DB
  EF -- "Web Push (VAPID)" --> Push --> PWA
  EF -- "solo resumen calculado" --> OR
```

Reglas de la vista:
- La PWA lee y escribe directo en PostgreSQL; **RLS es la frontera de seguridad** (ADR 0003).
- Solo las Edge Functions tienen secretos y hablan con OpenRouter o envían push.
- A OpenRouter va solo el resumen calculado y el texto del usuario, sin identificadores (CLAUDE.md §8).

## Estructura de `web/`

```
web/src/
  app/                      rutas (React Router), layout, navegación inferior, providers
  shared/
    supabase/               cliente, tipos generados, sesión
    ui/                     componentes shadcn/ui y tokens
    fechas/                 zona horaria, "hoy" local, semanas
    pwa/                    registro del service worker, suscripción push
  features/
    cuenta/                 HU-01..05, token personal para MCP
    hoy/                    HU-06, 43..45  (KPIs, agenda, mapa de calor)
    habitos/                HU-07..11, 46 (asistente, check-in, recordatorios)
    metas/                  HU-47, 71, 72 (metas por niveles, avance automático; ADR 0017)
    notas/                  HU-73..75 (componente de notas, búsqueda; ADR 0018)
    habilidades/            HU-65..68 (grafo con React Flow cargado en diferido; ADR 0020)
    proyectos/              HU-62..64 (check-in de construcción, OKR, Scorecard)
    calendario/             HU-76..79 (plantilla semanal, ajustes, conexión con Google; ADR 0016)
    tipos/
      registro.ts           tipos disponibles por release
      contrato.ts           interfaz TipoDeSeguimiento (ADR 0011)
      fuerza/  personalizado/                       (R1a)
      lectura/  bienestar/                          (R1b)
      proyecto/  habilidad/                         (R1c)
      nutricion/ (LIGERO)  cardio/                  (R2)
      estudio/  dejar/  finanzas/                   (aplazados, ADR 0015)
    repaso/                 preguntas y FSRS (desde notas y habilidades; R1c)
    estudio/                materias, temas, material (aplazado)
    progreso/               constancia, revisión semanal
    coach/                  R3
  sw.ts                     service worker (vite-plugin-pwa, estrategia injectManifest)
```

Cada feature: `domain/` (TypeScript puro), `application/` (hooks de TanStack Query, casos de uso), `infrastructure/` (consultas a Supabase, mapeadores), `presentation/` (componentes) e `index.ts` (lo único que otras features pueden importar).

Reglas que verifica el hook y la CI:
- `features/*/domain/**` no importa `react`, `@supabase/*`, `@tanstack/*` ni `fetch`.
- Ningún archivo fuera de `supabase/functions/_shared/ia/` contiene `openrouter.ai`.

## Estructura de `supabase/`

```
supabase/
  config.toml
  seed.sql                      datos de ejemplo para desarrollo (dos usuarios)
  migrations/
    AAAAMMDDHHMMSS_nombre.sql   una migración nueva por cambio; nunca editar una versionada
  functions/
    _shared/
      cors.ts  supabase.ts  zona-horaria.ts
      esquemas/                 esquemas Zod de los tipos (copiados o importados de web/)
      resumenes/                calculadora de resúmenes (la usan exportar-semana, mcp e ia-lote)
      ia/
        cliente-openrouter.ts   lista de modelos, respaldo, tope diario
        prompts/                interprete.md, analista.md, revisor.md, preguntas-estudio.md
        validar-cifras.ts       revisor determinista (RNF-16)
    recordatorios/              cada minuto (ADR 0005)
    ia-lote/                    cada noche (ADR 0012)
    coach/                      R3
    material/                   extrae texto y fragmentos de un PDF (ADR 0014)
    exportar/                   HU-05
    exportar-semana/            HU-80
    mcp/                        servidor MCP de solo lectura (ADR 0019)
    calendario/                 sincronización con Google Calendar (ADR 0016)
```

## Flujos clave

### Check-in de Fuerza (R1)

1. `FormularioFuerza` valida con `esquemaFuerza` (Zod).
2. `useRegistrarCheckIn` inserta `check_in` y sus `serie` con UUID del cliente; actualización optimista de Hoy.
3. `calcularMetricasFuerza` (dominio puro) arma la comparativa con la sesión anterior → pantalla "Resumen de sesión" (HU-50).
4. R3: el lote nocturno agrega el análisis revisado.

### Recordatorio (R1)

`pg_cron` (cada minuto) → `recordatorios` → hábitos con hora vencida sin check-in → límite y silencio → Web Push → `envio_notificacion`.

### Lote nocturno de IA (R3)

`pg_cron` (03:00 hora del usuario) → `ia-lote` → por usuario: resumen calculado → intérprete (si hay notas) → analista → revisor → guardar en `analisis` → memoria semanal los domingos.

## Seguridad

- RLS en todas las tablas: `using (user_id = auth.uid()) with check (user_id = auth.uid())`.
- Las funciones validan el JWT del usuario; las de cron usan la `service_role` y filtran por `user_id` explícitamente.
- Cabeceras: CSP sin `unsafe-eval`, `connect-src` limitado a Supabase.
