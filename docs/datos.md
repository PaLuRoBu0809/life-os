# Modelo de datos

Revisado el 2026-12-04. PostgreSQL en Supabase. Decisión: ADR 0004 (híbrido). **Toda tabla lleva `user_id uuid not null references auth.users on delete cascade`, RLS activo y la política `propietario`** (salvo las tablas de solo lectura del sistema, marcadas).

Convenciones: nombres en español y singular; `id uuid primary key` generado **en el cliente** (idempotencia, ADR 0006); `creado_en timestamptz default now()`; enums como `text` con `check` (más fácil de migrar que `create type`).

```mermaid
erDiagram
  perfil ||--o{ area : tiene
  area ||--o{ objetivo : agrupa
  area ||--o{ habito : agrupa
  objetivo ||--o{ habito : "se logra con"
  objetivo ||--o{ tarea : incluye
  habito ||--o{ check_in : registra
  check_in ||--o{ serie : "detalle Fuerza"
  rutina ||--o{ ejercicio_rutina : ordena
  ejercicio ||--o{ serie : en
  materia ||--o{ tema : contiene
  tema ||--o{ material : tiene
  material ||--o{ fragmento_material : "se divide en"
  tema ||--o{ pregunta : banco
  pregunta ||--o{ repaso : "estado FSRS"
  check_in ||--o| sesion_estudio : "detalle Estudio"
  libro ||--o{ sesion_lectura : registra
  check_in ||--o| analisis : "IA (R3)"
```

## Núcleo

| Tabla | Columnas principales | Notas |
|---|---|---|
| `perfil` | `user_id` (PK), `nombre_visible` (1–60), `zona_horaria` (IANA, null hasta que el navegador la informe), `limite_notificaciones` (4), `silencio_desde` (22:00), `silencio_hasta` (07:00), `kpis_elegidos text[]` (máx. 5), `creado_en`, `actualizado_en` | La crea el trigger `crear_perfil_al_registrarse` (nombre desde los metadatos de Google o la parte local del correo; zona desde los metadatos del enlace mágico). El cliente solo lee y actualiza; sin insert ni delete. En Realtime |
| `area` | `id`, `user_id`, `nombre`, `icono`, `color`, `archivada_en` | HU-14, HU-18 |
| `objetivo` | `id`, `user_id`, `area_id`, `resultado`, `fecha_limite`, `kpi_ref jsonb` | HU-47 |
| `habito` | `id`, `user_id`, `area_id`, `objetivo_id?`, `tipo` (`check` contra las claves de tipos), `disparador`, `accion`, `dias smallint[]` (0=domingo), `hora time`, `meta jsonb`, `nivel_por_defecto` (`RAPIDO`/`ESTANDAR`/`PROFUNDO`), `config jsonb` (métricas del tipo Personalizado, rutina, materia), `activo` | HU-07 |
| `check_in` | `id`, `user_id`, `habito_id`, `fecha date` (local), `estado` (`HECHO`/`PARCIAL`/`NO_HECHO`), `motivo_no_hecho?`, `nivel`, `energia smallint?` (1–5), `esfuerzo smallint?` (RPE 1–10), `contexto text[]`, `reflexion jsonb` (`{comoFue, porQue, ajuste, nota}`), `datos jsonb` (validado con el esquema del tipo), `registrado_en` | HU-08, HU-46. `secuencia smallint not null default 1`; único (`habito_id`, `fecha`, `secuencia`). Solo los hábitos con `config.variasPorDia` usan `secuencia > 1` (lo valida la app, P-08). En Fuerza, `datos` = `{ rutinaId, duracionMinutos }` y las series viven en `serie` (P-09); en Personalizado, `datos` = `{ valores: { [metricaId]: valor } }` (P-10) |
| `tarea` | `id`, `user_id`, `objetivo_id?`, `titulo`, `fecha`, `aplazamientos smallint`, `hecha_en` | HU-11 |
| `metrica_personalizada` | `id`, `user_id`, `habito_id`, `nombre`, `forma` (`NUMERO`/`DURACION`/`SI_NO`/`ESCALA`/`TEXTO`/`LISTA`), `unidad`, `meta`, `periodo`, `direccion` (`MAS`/`MENOS`/`RANGO`), `opciones text[]` | HU-15 |

## Fuerza

| Tabla | Columnas | Notas |
|---|---|---|
| `ejercicio` | `id`, `user_id`, `nombre`, `grupo_muscular` | |
| `rutina` / `ejercicio_rutina` | `id`, `user_id`, `nombre` / `rutina_id`, `ejercicio_id`, `orden` | HU-19 |
| `serie` | `id`, `user_id`, `check_in_id`, `ejercicio_id`, `orden`, `peso_kg numeric(6,2) check (>= 0)`, `repeticiones smallint check (> 0)`, `rir smallint check (0..10)` | HU-20. Volumen y 1RM se calculan, no se guardan |
| `medida_corporal` | `id`, `user_id`, `fecha`, `peso_kg`, `medidas jsonb` | HU-23 |

## Estudio (ADR 0014)

| Tabla | Columnas | Notas |
|---|---|---|
| `materia` | `id`, `user_id`, `nombre`, `meta_nota numeric(3,2)`, `escala_max` (5,0) | |
| `tema` | `id`, `user_id`, `materia_id`, `nombre`, `orden` | HU-53 |
| `sesion_estudio` | `id`, `user_id`, `check_in_id`, `tema_id`, `minutos`, `recuerdo_libre text`, `aprendido text`, `aciertos numeric`, `preguntas_respondidas smallint` | HU-24..26, 54 |
| `material` | `id`, `user_id`, `tema_id`, `nombre`, `ruta_storage`, `estado` (`PROCESANDO`/`LISTO`/`ERROR`) | Archivo en Supabase Storage (bucket privado por usuario) |
| `fragmento_material` | `id`, `user_id`, `material_id`, `orden`, `texto` | Para el contexto cerrado y la verificación de citas |
| `pregunta` | `id`, `user_id`, `tema_id`, `enunciado`, `respuesta`, `origen` (`PROPIA`/`IA`/`FALLADA`), `fragmento_id?`, `cita?`, `estado` (`PENDIENTE`/`APROBADA`/`DESCARTADA`) | HU-55, 57 |
| `repaso` | `pregunta_id` (PK), `user_id`, `estado_fsrs jsonb`, `vence_en timestamptz`, `ultima_calificacion` | HU-56 |
| `nota` | `id`, `user_id`, `materia_id`, `nombre`, `porcentaje numeric`, `valor numeric?`, `prediccion numeric?` | HU-28, 29 |

## Lectura, proyecto, nutrición

| Tabla | Columnas | Notas |
|---|---|---|
| `libro` | `id`, `user_id`, `titulo`, `autor`, `paginas_total`, `terminado_en` | HU-30 |
| `sesion_lectura` | `id`, `user_id`, `check_in_id`, `libro_id`, `minutos`, `pagina_final`, `resumen`, `idea_aplicable` | HU-31 |
| `conversacion_cliente` | `id`, `user_id`, `check_in_id?`, `negocio`, `ciudad`, `persona_rol`, `problema`, `solucion_actual`, `costo`, `intentos_previos`, `compromiso` (`NINGUNO`/`REUNION`/`REFERIDO`/`PILOTO`/`PAGO`), `citas text[]`, `senal smallint`, `etiquetas text[]` | HU-33..35 |
| `decision` | `id`, `user_id`, `area_id`, `hipotesis`, `a_favor`, `en_contra`, `decision`, `autor`, `reemplaza_id?` | HU-36. Sin `update`: política solo `insert`/`select` |
| `comida_plantilla` / `comida` | `nombre`, `kcal`, `proteina_g`, `carbohidratos_g`, `grasa_g` / + `fecha`, `hora`, `origen` (`MANUAL`/`PLANTILLA`/`IA`) | HU-37, 38 |

## Notificaciones, revisión e IA

| Tabla | Columnas | Notas |
|---|---|---|
| `suscripcion_push` | `id`, `user_id`, `endpoint` (único), `p256dh`, `auth`, `dispositivo` | ADR 0005 |
| `envio_notificacion` | `id`, `user_id`, `habito_id?`, `programado_para`, `enviado_en`, `resultado` | RNF-07 |
| `revision_semanal` | `id`, `user_id`, `semana` (lunes), `funciono`, `no_funciono`, `prioridades text[3]` | HU-40 |
| `analisis` | `id`, `user_id`, `check_in_id?`, `tipo` (`CHECK_IN`/`ALERTA`/`SEMANA`), `texto`, `cifras_citadas jsonb`, `modelo`, `aprobado bool` | HU-42, 51 |
| `memoria_semanal` | `user_id`, `semana`, `resumen` (~200 tokens) | ADR 0012 |
| `uso_ia` | `id`, `user_id`, `funcion`, `modelo`, `tokens_entrada`, `tokens_salida`, `ok`, `creado_en` | RNF-15, 17 |

## Plantilla de migración

```sql
create table public.libro (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  titulo text not null check (length(titulo) between 1 and 200),
  paginas_total integer not null check (paginas_total > 0),
  creado_en timestamptz not null default now()
);

alter table public.libro enable row level security;

create policy propietario on public.libro
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create index libro_user_id_idx on public.libro (user_id);
```

Prueba obligatoria por tabla (Vitest contra `supabase start`): el usuario B no lee ni escribe filas del usuario A.
