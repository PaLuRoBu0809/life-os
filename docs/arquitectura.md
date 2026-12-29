# Arquitectura

Revisado el 2026-12-26. Decisiones: ADR 0003, 0004, 0010 y 0015–0025. La arquitectura de la PWA anterior está en el historial de git de este archivo.

## Vista general

```mermaid
flowchart LR
  subgraph Telefono["Teléfono Android"]
    UI["App Expo<br/>Expo Router · NativeWind"]
    DOM["Dominio puro (TS)<br/>fórmulas · reglas · avisos"]
    ACC["Capa de acciones<br/>valida con Zod y escribe"]
    SQL[("SQLite local")]
    NOT["Notificaciones locales"]
    UI --> ACC --> SQL
    ACC --> DOM
    UI -- lee --> SQL
    ACC --> NOT
  end
  SYNC["PowerSync<br/>(ADR 0017)"]
  subgraph Supabase
    AUTH["Auth<br/>Google · correo"]
    PG[("Postgres + RLS<br/>tablas · resúmenes · vistas")]
    EF["Edge Functions<br/>ia · google-calendar · exportar · borrar-cuenta · mcp (fase 2)"]
    CRON["pg_cron<br/>renovar canales de Google"]
  end
  GC["Google Calendar API"]
  OR["OpenRouter<br/>(solo funciones automáticas)"]
  CL["Claude<br/>web · escritorio · móvil · voz"]
  MCP["MCP<br/>fase 1: Supabase oficial (solo lectura)<br/>fase 2: propio"]

  SQL <--> SYNC <--> PG
  UI -- sesión --> AUTH
  UI -- invoca con JWT --> EF
  EF --> PG
  CRON --> EF
  EF <--> GC
  EF --> OR
  CL --> MCP --> PG
```

Reglas de la vista:

- **La app lee siempre de SQLite** y nunca espera a la red para mostrar algo (ADR 0017).
- **Toda escritura pasa por la capa de acciones** (`application/acciones.ts` de cada sección), que valida con Zod, llama al dominio y escribe en SQLite. La UI no escribe en SQLite directamente.
- **RLS en Supabase es la frontera de seguridad**; las reglas de sincronización filtran por `user_id`.
- **Solo las Edge Functions tienen secretos** (Google, OpenRouter, `service_role`). La app conoce la URL y la llave pública.
- **Claude no toca la app**: lee Supabase por MCP (ADR 0021).

## Estructura de `app/`

```
app/
  app.json  eas.json  tailwind.config.js  babel.config.js  jest.config.js
  app/                         rutas de Expo Router (solo pantallas y layouts)
    (pestañas)/
      hoy.tsx  gimnasio.tsx  proyectos.tsx  aprendizaje.tsx  lectura.tsx
    organiza/  historial/  avisos/  notas/  metas/  ajustes/  primer-uso/
    _layout.tsx
  src/
    shared/
      ui/                      tokens.ts + componentes base (ADR 0016)
      datos/                   cliente SQLite, esquema local, sincronización
      supabase/                cliente (Auth, Edge Functions) y tipos generados
      esquemas/                Zod compartidos con las Edge Functions
      fechas/                  "hoy" local, semanas que empiezan el lunes, 28 días
      bloques/                 contrato ProveedorDeBloques
    features/
      hoy/  historial/  avisos/  gimnasio/  proyectos/  aprendizaje/
      lectura/  notas/  metas/  ajustes/  primer-uso/  google/
```

Cada feature tiene las mismas cuatro capas:

| Capa | Qué tiene | Puede importar |
|---|---|---|
| `domain/` | Tipos, fórmulas y reglas puras (1RM, constancia, % OKR, límite de avisos) | Solo TypeScript y otros `domain/` vía `index.ts` |
| `application/` | Acciones (escrituras validadas), consultas a SQLite, hooks | `domain/`, `shared/datos`, `shared/esquemas` |
| `infrastructure/` | Adaptadores: Edge Functions, Google, notificaciones | `application/`, `shared/supabase` |
| `presentation/` | Pantallas y componentes | `application/`, `shared/ui` |

Una feature solo importa el `index.ts` de otra. Reglas que verifican el hook y la CI (ver [`calidad.md`](calidad.md)):

- `domain/` no importa `react`, `react-native`, `expo-*`, `@supabase/*` ni hace `fetch`.
- `presentation/` no importa el cliente de SQLite ni de Supabase: usa `application/`.
- Nadie fuera de `supabase/functions/_shared/ia/` llama a `openrouter.ai`.

## Datos en el teléfono (`shared/datos/`)

- **Escribir:** `guardarFila(tabla, id, cambios)` desde una acción. Pone dueño y fechas. Modelo: `features/ajustes/application/acciones.ts`.
- **Leer:** `useFilas(sql)` desde `application/consultas.ts`. La pantalla se actualiza sola.
- **Solo se guarda lo que se conoce:** una columna sin valor queda vacía y el valor sugerido se pone al leer. Así un teléfono nuevo no pisa en la nube lo que aún no ha bajado.
- **Un archivo por cuenta**, y otro para quien no tiene. Al entrar, lo registrado sin cuenta pasa a la cuenta. Al salir se borra, salvo que falte algo por subir.
- **Ids calculados** para `dia` y `area_config` (`idDeDia`, `idDeArea`): dos teléfonos sin internet crean la misma fila.
- **Conflictos:** gana el más reciente (trigger de Postgres). Quien sube detecta el reemplazo y deja un `aviso` de tipo `cambio_reemplazado`. Un dato que Postgres rechaza deja `cambio_rechazado` y no traba la cola.

## Contrato entre Hoy y las secciones

Hoy no sabe de series ni de páginas. Cada sección implementa:

```ts
interface ProveedorDeBloques {
  readonly area: AreaConBloques;                         // 'gimnasio' | 'proyectos' | ...
  rutaDeHerramienta(bloque: BloqueDelDia): string;       // qué pantalla abre al tocarlo
  sugerir?(contexto: ContextoDelDia): Promise<readonly Sugerencia[]>; // para Organiza tu día
}
```

Está en `shared/bloques/proveedor.ts`; cada sección se inscribe con `registrarProveedor`. Un área sin proveedor abre `/bloque/<id>`, el cierre simple (Hecho, En parte, No lo hice). El resultado no pasa por el contrato: la herramienta lo guarda en `bloque.resultado.resumen` ("6 de 6 series") y Hoy lo lee de ahí. `sugerir` es asíncrono porque cada sección lee lo suyo del teléfono; devuelve ideas con duración, motivo y prioridad.

Orden de las sugerencias de huecos (HU-HOY-04): tarea con estrella del proyecto atrasado → tema de la habilidad bajo su meta → lectura si no se llegó al objetivo.

## Estructura de `supabase/`

```
supabase/
  config.toml  seed.sql
  migrations/                     una por cambio; nunca editar una versionada
  functions/
    _shared/  cors.ts  supabase.ts  zona-horaria.ts  ia/ (OpenRouter, prompts, validar-cifras)
    ia/                           diagnóstico de una línea, sugerencias, pregunta de tarjeta
    google-calendar/              OAuth, sincronización incremental, webhooks, calendario "Life OS"
    exportar/                     JSON completo o CSV por área (HU-AJU-21)
    borrar-cuenta/                HU-AJU-22
    mcp/                          fase 2 del ADR 0021
```

## Flujos clave

### Registrar una serie (sin conexión)

1. `PantallaSesion` → `registrarSerie({ejercicio, pesoKg, reps, rir})` en `gimnasio/application/acciones.ts`.
2. Zod valida; `calcularUnoRmEstimado` (Epley con reps + RIR) da el 1RM de la serie.
3. Se escribe en SQLite (`serie`) con UUID del teléfono; la pantalla se actualiza al instante.
4. La cola de PowerSync sube la fila a Supabase cuando hay red; Claude la ve después.

### Organiza tu día

1. La app lee el plan base (ciclo de gimnasio, bloques programados, eventos de Google guardados).
2. Cada `ProveedorDeBloques.sugerir` propone; `hoy/domain/huecos.ts` encuentra huecos ≥ 30 min y `organiza/domain/plan.ts` reparte una idea por hueco.
3. La persona acepta, mueve o quita; toca "Comenzar mi día".
4. `avisos/domain/programar.ts` calcula los recordatorios (máximo 5, silencio 22–06) y se programan localmente.

### Cierre del día

Último bloque o hora de cierre (21:00 por defecto) → resumen de noche → `resumen_dia` y `estado_meta` se escriben → se sincronizan.

## Seguridad

- RLS en todas las tablas: `using (user_id = auth.uid()) with check (user_id = auth.uid())`, probado con dos usuarios.
- Tokens de Google solo en el servidor, en `conexion_google`, sin políticas de lectura para el cliente.
- El texto del usuario (notas, títulos) es **dato, nunca instrucción**, para la IA y para Claude.
- Sesión en el almacenamiento seguro del teléfono (`expo-secure-store`).
