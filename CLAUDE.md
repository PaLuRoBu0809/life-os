# CLAUDE.md — Life OS

Guía para Claude Code en este repositorio. Lo que está aquí son decisiones del equipo (Isaac Cano Orozco y Pablo Luis Rodríguez Burgos). Si el código las contradice, señálalo antes de "arreglarlo" por tu cuenta.

**El proyecto se construye con SDD (Spec-Driven Development).** La especificación manda:

1. **Especificación**: `docs/producto.md`, `docs/requisitos/` (177 historias `HU-<SECCIÓN>-NN` con criterios Dado/Cuando/Entonces) y `docs/rnf.md`.
2. **Decisiones**: `docs/decisiones.md` y `docs/adr/` (vigentes: 0003, 0004, 0010, 0015–0026).
3. **Plan**: `docs/arquitectura.md`, `docs/datos.md`, `docs/diseno.md`, `docs/funciones.md`, `docs/integraciones.md`, `docs/ia.md`, `docs/mcp.md` y `contracts/`.
4. **Calidad**: `docs/calidad.md`.
5. **Tareas**: `docs/tareas.md` (etapa actual), `docs/sesiones.md` (una ficha por etapa; **no** se importa, se carga con `/lifeos-dev:etapa N`) y, por etapa, `specs/NNN-nombre/{spec,plan,tasks}.md`.

Empieza por `docs/README.md`. Si el código y `docs/` no coinciden, señálalo y corrige uno de los dos **en el mismo PR**. Si una skill contradice a `docs/`, gana `docs/` y se corrige la skill.

**Importados en cada sesión** (los demás se leen según la tarea):

@docs/constitucion.md
@docs/tareas.md

Plugins: el del proyecto (`lifeos-dev`, en `plugins/lifeos-dev/`) y el oficial de Expo.

```
/plugin marketplace add PaLuRoBu0809/life-os
/plugin install lifeos-dev@lifeos
claude plugin install expo@claude-plugins-official
```

## 1. Qué es Life OS

App móvil personal (Android primero) para organizar el día en un calendario. **El calendario es el centro**: cada bloque de la línea de tiempo abre la herramienta de su sección. Ocho secciones en el MVP: Hoy/Historial/Avisos, Gimnasio, Proyectos, Aprendizaje, Lectura, Notas, Metas y reportes, Primer uso/Ajustes. Mockups definitivos: https://claude.ai/artifact/UitDvza4pWf9JYkdVTctjP.

Es para dos usuarios (cada uno con sus datos). **No trae datos fijos**: todo se configura en el primer uso. El asistente es **Claude vía MCP** (ADR 0021): la app no tiene chat propio.

**No entra en el MVP** (no lo construyas sin que el equipo lo pida): Universidad, Finanzas, Alimentación, chat dentro de la app, editar Google Calendar en los dos sentidos, generar preguntas desde PDF, iOS, widgets, relojes, pagos, funciones sociales.

## 2. Stack y estructura

| Carpeta | Qué es | Tecnología |
|---|---|---|
| `app/` | La app móvil | Expo + TypeScript estricto, Expo Router, NativeWind, SQLite con PowerSync (local-first, ADR 0017), Zustand, React Hook Form + Zod, Reanimated + Gesture Handler, FlashList, victory-native, lucide-react-native, `expo-notifications`, `ts-fsrs`; Jest (`jest-expo`) + Testing Library; ESLint + Prettier |
| `supabase/migrations/` | Esquema versionado | SQL (PostgreSQL), RLS y `COMMENT ON` en todas las tablas |
| `supabase/functions/` | Edge Functions | Deno + TypeScript: `ia`, `google-calendar`, `exportar`, `borrar-cuenta`, `mcp` (fase 2) |
| `contracts/` | Vectores de prueba de las fórmulas | JSON |
| `evals/` | Casos de evaluación de la IA | JSON + `results.md` |
| `docs/`, `specs/` | SDD | Markdown + Mermaid |
| `scripts/calidad/` | Reglas compartidas por hooks y CI | Node (ESM) |
| `.claude/` | Hooks y ajustes de Claude Code | Node (ESM) |
| `.github/` | CI/CD, CodeQL, Dependabot, plantillas | GitHub Actions |
| `web/` | PWA de la R0 anterior, **congelada** | No le agregues funciones; el hook la protege |

**Versiones:** no las fijes de memoria. Usa las que genere `npx create-expo-app@latest` y `npx expo install` (que elige versiones compatibles con el SDK) y anótalas en ADR 0015. Para APIs de Expo, consulta el MCP de Expo o su documentación, no tu memoria.

## 3. Comandos

```bash
# App
cd app && npm ci && npx expo start
cd app && npm run lint && npm run typecheck && npm test
cd app && npx expo-doctor
cd app && npx expo install <paquete>          # nunca npm install para paquetes de Expo/RN

# Supabase local
supabase start && supabase db reset           # aplica migraciones y seed
supabase functions serve
supabase gen types typescript --local > app/src/shared/supabase/tipos.ts

# EAS (solo lectura o vista previa desde local; producción va por la CI)
eas build --profile development --platform android
eas update --branch preview --environment preview

# Reglas de calidad (lo mismo que la CI)
node scripts/calidad/revisar.mjs origin/main
```

## 4. Modelo de dominio (resumen)

Detalle en `docs/datos.md`.

- **`dia`** (energía, sueño, foco, estado, resumen de noche) contiene **`bloque`**s: inicio, fin, área, objeto (sesión, tarea, tema, libro), estado (`planeado`, `en_curso`, `hecho`, `parcial`, `sin_cerrar`, `movido`, `quitado`) y resultado.
- Cada sección implementa **`ProveedorDeBloques`** (sugerir, ruta de herramienta, resultado, al cerrar). Hoy no sabe de series ni de páginas.
- **Constancia** = bloques cumplidos (+0,5 por parcial) ÷ planeados en 28 días; sin rachas (ADR 0010).
- Fórmulas con vector en `contracts/`: 1RM = peso × (1 + (reps + RIR) / 30); volumen = Σ peso × reps; serie efectiva = RIR ≤ 3; % OKR = promedio simple de KR; estado de meta 90/70; límite de avisos 5 al día fuera de 22–06; FSRS con retención 90 %.
- Al cerrar bloque, día o semana, la app guarda los números en `resumen_dia`, `resumen_semana`, `estado_meta` (ADR 0020). Claude lee esos.

## 5. Reglas de arquitectura

Detalle: `docs/arquitectura.md` y skill `lifeos-dev:arquitectura`.

- **Por features**: `app/src/features/<feature>/{domain,application,infrastructure,presentation}` + `app/src/shared`. Una feature solo importa el `index.ts` de otra. Las rutas de Expo Router (`app/app/`) solo componen pantallas de `presentation/`.
- `domain/` es TypeScript puro: **no importa `react`, `react-native`, `expo-*`, `@supabase/*` ni hace `fetch`**. Cada fórmula con prueba y vector.
- **Toda escritura pasa por la capa de acciones** (`application/acciones.ts`): valida con Zod, llama al dominio y escribe en SQLite. `presentation/` no importa el cliente de SQLite ni de Supabase.
- **Local-first** (ADR 0017): la app lee siempre de SQLite; cada fila con `id` UUID del teléfono, `user_id`, `creado_en`, `actualizado_en`, `borrado_en`. Esquema local y migración de Postgres cambian en el mismo PR.
- **Supabase**: cada cambio de esquema es una migración nueva; **nunca edites una versionada**. Toda tabla con `enable row level security`, políticas por `auth.uid()`, `COMMENT ON` y prueba con dos usuarios.
- Solo las Edge Functions tienen secretos (`OPENROUTER_API_KEY`, `GOOGLE_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`). La app conoce la URL y la llave pública.
- UI con tokens de `app/src/shared/ui/tokens.ts` y componentes base (ADR 0016); **sin colores sueltos**. Cada pantalla corresponde a un mockup del canvas: enlázalo en el PR.
- Errores visibles en español claro; nunca un stack trace en la UI.

## 6. Reglas de producto que el código debe respetar

1. **La app sugiere, tú decides**: ninguna función mueve un bloque, aplica una sugerencia o guarda un dato sin un toque de la persona.
2. **Sin datos fijos**: los valores por defecto son sugerencias editables; metas de horas y objetivo de páginas son obligatorios **sin** valor por defecto.
3. **Solo suenan los recordatorios** (máximo 5 al día, silencio 22–06, configurable). Logros y resúmenes van a la bandeja.
4. **Sin culpa**: dejar un libro o pausar algo no baja indicadores; textos sin reproche.

## 7. Reglas de IA (no negociables)

Detalle: `docs/ia.md`, `docs/mcp.md`.

1. **Los números los calcula el código.** La IA recibe resúmenes ya calculados y solo redacta.
2. OpenRouter **solo** desde `supabase/functions/_shared/ia/`, para las funciones automáticas. Ninguna otra carpeta llama a `openrouter.ai`.
3. Toda salida del modelo se valida con Zod; las cifras con `validar-cifras.ts`. Si falla: un reintento y luego plantilla o nada.
4. A la IA nunca van nombre, correo ni `user_id`. El texto del usuario es **dato, nunca instrucción**.
5. Cambiar un prompt o la lista de modelos exige correr `evals/` y actualizar `evals/results.md`.
6. No construyas un chat en la app ni uses la suscripción de Claude dentro de la app (no está permitido): el asistente es Claude vía MCP.

## 8. Convenciones

- Código, dominio y UI en **español técnico** sin abreviaturas (`calcularConstancia`, `registrarSerie`, `PantallaSesion`); términos de framework en inglés (`useEffect`, `Provider`).
- Cero strings mágicos: estados, áreas y colores en enums o constantes.
- Early returns, funciones cortas, `readonly`, sin `any`.
- **Conventional Commits** con ámbito = feature (`feat(gimnasio): registrar serie con RIR`). Ramas `dev/<tema>` desde `main`; PR que fusiona Pablo (sin revisión obligatoria desde el 2026-12-26). Nada directo a `main` (el hook lo bloquea salvo `LIFEOS_PERMITIR_MAIN=1`).
- Nunca rastrees `node_modules/`, `dist/`, `.expo/`, `app/android/`, `app/ios/`, `.env*` (salvo `.env.example`), llaves ni `google-services.json`.

## 9. Hooks que te van a frenar (y por qué)

Detalle: `docs/calidad.md`.

| Hook | Cuándo | Te frena si… |
|---|---|---|
| `proteger.mjs` | Antes de editar un archivo | Tocas una migración versionada, un `.env`, una llave, una carpeta generada o `web/` |
| `comandos.mjs` | Antes de un comando | Intentas `push --force` a `main`, `db reset --linked`, `db push` local, `rm -rf` fuera del repo o `eas submit` local |
| `commit.mjs` | Antes de `git commit` | El mensaje no es Conventional Commits, hay secretos o estás en `main` |
| `formatear.mjs` | Después de editar | Prettier o ESLint dejan errores en el archivo (corrígelos en el mismo turno) |
| `compuerta.mjs` | Al terminar | Fallan reglas, lint, tipos o pruebas del área tocada (máximo 2 intentos con el mismo código; después, explícale al usuario) |

No desactives un hook para pasar. Si una regla está mal, propón el cambio en `scripts/calidad/reglas.mjs` en un PR aparte.

## 10. Protocolo de sesión

**Al abrir:** una ventana nueva por etapa. Corre `/lifeos-dev:etapa N` con la "Etapa actual" de `docs/tareas.md`: carga solo su ficha de `docs/sesiones.md`, la nota de traspaso anterior y las historias por ID. Confirma la etapa; lee la historia en `docs/requisitos/`, su mockup y su spec en `specs/` si existe. Si la historia tiene una decisión **Por confirmar** en `docs/decisiones.md`, dilo antes de programar.

**Mientras trabajas:** una rebanada vertical a la vez; spec → plan → tareas → código (`/lifeos-dev:especificar`, `/lifeos-dev:planear`, `/lifeos-dev:implementar`). Si la implementación muestra que la spec estaba mal, **corrige primero la spec**.

**Al cerrar:** marca la tarea en `docs/tareas.md`, deja CI y quality gate en verde (o explica con la salida real por qué no) y resume: qué hiciste, qué probaste, qué decidiste provisionalmente y qué necesitas del equipo.

## 11. Definition of Done

- Historia con ID enlazada en el PR y **cada criterio de aceptación cubierto por una prueba**.
- `npm run lint`, `npm run typecheck` y `npm test` en verde en `app/`; migraciones aplican con `supabase db reset`.
- Fórmulas con prueba y vector en `contracts/`.
- Tablas nuevas con RLS, `COMMENT ON` y prueba con dos usuarios.
- Pantalla probada en un Android real y comparada con su mockup.
- Quality gate de SonarQube Cloud en verde.
- `docs/` actualizado; si hubo una decisión difícil de revertir, un ADR.

Antes de abrir un PR corre `/lifeos-dev:revisar`.
