# Modelo de datos

Revisado el 2026-12-15 (ADR 0015–0020). PostgreSQL en Supabase. Decisión: ADR 0004 (híbrido). **Toda tabla lleva `user_id uuid not null references auth.users on delete cascade`, RLS activo y la política `propietario`** (salvo las tablas de solo lectura del sistema, marcadas).

Convenciones: nombres en español y singular; `id uuid primary key` generado **en el cliente** (idempotencia, ADR 0006); `creado_en timestamptz default now()`; enums como `text` con `check` (más fácil de migrar que `create type`). Las referencias a filas propias (`area_id`, `habito_id`, `objetivo_id`) se validan en el `with check` de la política con un `exists` que pasa por la RLS de la tabla referida: nadie cuelga una fila suya de una fila ajena. `truncate` se revoca a `authenticated` (no pasa por RLS).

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
  objetivo ||--o{ objetivo : "meta padre (ADR 0017)"
  ejercicio ||--o{ plan_ejercicio : "plan escrito"
  habilidad ||--o{ habilidad_relacion : conecta
  nota }o--o| check_in : "enlace polimórfico (ADR 0018)"
  pregunta }o--o| nota : "nace de"
  bloque_semanal ||--o{ ajuste_bloque : "cambios del día"
```

## Núcleo

| Tabla | Columnas principales | Notas |
|---|---|---|
| `perfil` | `user_id` (PK), `nombre_visible` (1–60), `zona_horaria` (IANA, null hasta que el navegador la informe), `limite_notificaciones` (4), `silencio_desde` (22:00), `silencio_hasta` (07:00), `kpis_elegidos text[]` (máx. 5), `creado_en`, `actualizado_en` | La crea el trigger `crear_perfil_al_registrarse` (nombre desde los metadatos de Google o la parte local del correo; zona desde los metadatos del enlace mágico). El cliente solo lee y actualiza; sin insert ni delete. En Realtime |
| `area` | `id`, `user_id`, `nombre` (1–40), `icono`, `color`, `archivada_en` | HU-14, HU-18. En Realtime. Migración `crear_nucleo` (spec 002) para esta tabla y las cinco siguientes del núcleo |
| `objetivo` | `id`, `user_id`, `area_id`, `resultado`, `horizonte` (`DIARIO`/`SEMANAL`/`MENSUAL`/`TRIMESTRAL`/`SEMESTRAL`), `periodo_inicio date`, `periodo_fin date`, `objetivo_padre_id?` (mismo usuario y horizonte mayor; lo valida el trigger `validar_objetivo_padre` con `hint` en español, también al cambiar el horizonte), `medicion jsonb` (`{ tipo: CONTEO_CHECK_INS, habitoId, meta }` o `{ tipo: PROMEDIO_DE_HIJAS }`, P-33; OKR y resultados clave de Proyecto, P-31), `cerrado_en?`, `avance_final numeric?`, `archivado_en?` | HU-47, HU-71, 72 (ADR 0017). Un OKR es un `TRIMESTRAL` con resultados clave como hijos (HU-63). Al borrar o archivar el padre (o bajar su horizonte), los hijos quedan con `objetivo_padre_id` nulo (trigger `objetivo_desenlazar_hijas`, migración `crear_revision_semanal`). `cerrado_en` y `avance_final` los escribe la app al terminar el periodo (HU-72) |
| `habito` | `id`, `user_id`, `area_id`, `objetivo_id?`, `tipo` (`check` contra las claves de tipos), `disparador`, `accion`, `dias smallint[]` (0=domingo), `hora time`, `meta jsonb`, `nivel_por_defecto` (`RAPIDO`/`ESTANDAR`/`PROFUNDO`), `config jsonb` (métricas del tipo Personalizado, rutina, materia), `activo` | HU-07. `tipo` usa las mismas claves que `CLAVES_DE_TIPO` (`web/src/features/tipos/domain/claves.ts`; una prueba lo verifica). En Realtime |
| `check_in` | `id`, `user_id`, `habito_id`, `fecha date` (local), `estado` (`HECHO`/`PARCIAL`/`NO_HECHO`), `motivo_no_hecho?` (`CANSANCIO`/`TIEMPO`/`OLVIDO`/`CLIMA`/`SIN_GANAS`/`OTRO`, HU-46; obligatorio si `NO_HECHO`), `nivel`, `energia smallint?` (1–5), `esfuerzo smallint?` (RPE 1–10), `contexto text[]`, `reflexion jsonb` (`{nota, comoFue, porQue, ajuste, condicionales: {SUENO?, MOLESTIA?}}`; las condicionales son las respuestas a las preguntas por reglas de ADR 0013), `datos jsonb` (validado con el esquema del tipo), `registrado_en`, `actualizado_en` | HU-08, HU-46. En Realtime. `secuencia smallint not null default 1`; único (`habito_id`, `fecha`, `secuencia`). Solo los hábitos con `config.variasPorDia` usan `secuencia > 1` (lo valida la app, P-08). En Fuerza, `datos` = `{ rutinaId, duracionMinutos }` y las series viven en `serie` (P-09); en Personalizado, `datos` = `{ valores: { [metricaId]: valor } }` (P-10) |
| `tarea` | `id`, `user_id`, `objetivo_id?`, `titulo`, `fecha`, `aplazamientos smallint`, `hecha_en` | HU-11 |
| `nota` | `id`, `user_id`, `titulo`, `idea`, `cuerpo` (Markdown), `resumen?`, `explicalo_simple?`, `etiquetas text[]`, `entidad?` (`CHECK_IN`/`HABITO`/`OBJETIVO`/`HABILIDAD`/`LIBRO`/`PROYECTO`), `entidad_id uuid?`, `busqueda tsvector` (generada, `spanish` sobre `public.texto_busqueda` = `unaccent` inmutable, índice GIN), `actualizado_en` | HU-73..75 (ADR 0018). Un trigger en cada tabla enlazable (`check_in`, `habito`, `objetivo`; las demás al crearse) pone `entidad_id` en nulo al borrar. Buscar con la RPC `buscar_notas(consulta)`, que quita las tildes de la consulta igual que del texto |
| `metrica_personalizada` | `id`, `user_id`, `habito_id`, `nombre`, `forma` (`NUMERO`/`DURACION`/`SI_NO`/`ESCALA`/`TEXTO`/`LISTA`), `unidad`, `meta`, `periodo` (`DIARIO`/`SEMANAL`/`MENSUAL`), `direccion` (`MAS`/`MENOS`/`RANGO`), `opciones text[]`, `principal bool` (una por hábito, índice único parcial), `rango_min`/`rango_max numeric` (obligatorios con `RANGO`), `orden smallint` | HU-15. Columnas de `principal` en adelante: migración `ampliar_metrica_personalizada` (R1.5) |

## Fuerza

| Tabla | Columnas | Notas |
|---|---|---|
| `ejercicio` | `id`, `user_id`, `nombre`, `grupo_muscular` | |
| `rutina` / `ejercicio_rutina` | `id`, `user_id`, `nombre` / `rutina_id`, `ejercicio_id`, `orden` | HU-19 |
| `ejercicio` (config) | + `reps_min smallint` (6), `reps_max smallint` (12), `incremento_kg numeric(4,2)` (2,5), `descanso_segundos smallint` (150) | Rango de la doble progresión (HU-59) y descanso por defecto (HU-60) |
| `serie` | `id`, `user_id`, `check_in_id`, `ejercicio_id`, `orden`, `peso_kg numeric(6,2) check (>= 0)`, `repeticiones smallint check (> 0)`, `rir smallint? check (0..10)`, `descanso_segundos smallint?` | HU-20, HU-60. Volumen, 1RM y diferencia con el plan se calculan, no se guardan |
| `plan_ejercicio` | `id`, `user_id`, `ejercicio_id`, `rutina_id`, `peso_kg numeric(6,2) check (> 0)`, `repeticiones smallint check (> 0)`, `origen` (`USUARIO`/`PROPUESTA_CONFIRMADA`), `creado_en`, `usado_en_check_in_id?` | HU-58, 59. Un plan vigente por (`ejercicio_id`, `rutina_id`): el más reciente sin `usado_en_check_in_id` |
| `medida_corporal` | `id`, `user_id`, `fecha`, `peso_kg`, `medidas jsonb` | HU-23 (R2) |

Migración `crear_fuerza` (R1.6): las cinco tablas con RLS `propietario_*` (las hijas comprueban que el padre sea del usuario), `grupo_muscular` en (`PECHO`, `ESPALDA`, `PIERNA`, `GLUTEO`, `HOMBRO`, `BRAZO`, `CORE`, `OTRO`), `ejercicio_rutina` único (`rutina_id`, `orden`) diferible, y la función `guardar_sesion_fuerza(sesion jsonb) returns uuid` (`security invoker`): crea o reemplaza el check-in del día, reemplaza sus series, marca los planes usados y crea los confirmados, todo en una transacción.

## Estudio (ADR 0014) · aplazado (ADR 0015)

| Tabla | Columnas | Notas |
|---|---|---|
| `materia` | `id`, `user_id`, `nombre`, `meta_nota numeric(3,2)`, `escala_max` (5,0) | |
| `tema` | `id`, `user_id`, `materia_id`, `nombre`, `orden` | HU-53 |
| `sesion_estudio` | `id`, `user_id`, `check_in_id`, `tema_id`, `minutos`, `recuerdo_libre text`, `aprendido text`, `aciertos numeric`, `preguntas_respondidas smallint` | HU-24..26, 54 |
| `material` | `id`, `user_id`, `tema_id`, `nombre`, `ruta_storage`, `estado` (`PROCESANDO`/`LISTO`/`ERROR`) | Archivo en Supabase Storage (bucket privado por usuario) |
| `fragmento_material` | `id`, `user_id`, `material_id`, `orden`, `texto` | Para el contexto cerrado y la verificación de citas |
| `pregunta` | `id`, `user_id`, `tema_id?`, `nota_id?`, `habilidad_id?`, `enunciado`, `respuesta`, `origen` (`PROPIA`/`IA`/`FALLADA`), `fragmento_id?`, `cita?`, `estado` (`PENDIENTE`/`APROBADA`/`DESCARTADA`) | HU-55, 57, 75. Migración `crear_repaso` (R1.16) crea `nota_id`, `habilidad_id`, `enunciado`, `respuesta`, `origen` y `estado` (las propias entran `APROBADA`); `tema_id`, `fragmento_id` y `cita` llegan con Estudio |
| `repaso` | `pregunta_id` (PK), `user_id`, `estado_fsrs jsonb?` (tarjeta de `ts-fsrs`; null = nueva), `vence_en timestamptz`, `ultima_calificacion? (1..4)` | HU-56. Nace con cada pregunta (trigger `pregunta_crear_repaso`); se responde con la RPC `responder_repaso`, que también escribe `registro_repaso` |
| `registro_repaso` | `id`, `user_id`, `pregunta_id`, `calificacion (1..4)`, `fecha date` (local), `respondido_en` | HU-67. Historial para la retención de 28 días (P-29) |
| `calificacion` | `id`, `user_id`, `materia_id`, `nombre`, `porcentaje numeric`, `valor numeric?`, `prediccion numeric?` | HU-28, 29. Antes se llamaba `nota`; se renombró porque `nota` es la tabla de notas transversales (ADR 0018) |

## Habilidades (ADR 0020)

| Tabla | Columnas | Notas |
|---|---|---|
| `habilidad` | `id`, `user_id`, `area_id?`, `nombre`, `nivel_percibido smallint (1..5)`, `en_roadmap boolean` | HU-65..68. Retención y % dentro del roadmap se calculan |
| `habilidad_relacion` | `id`, `user_id`, `origen_id`, `destino_id`, único (`origen_id`, `destino_id`), `check (origen_id <> destino_id)` | HU-66. Sin ciclos: trigger `validar_relacion_sin_ciclo` (P-32) |
| `sesion_habilidad` | `id`, `user_id`, `check_in_id` (único), `habilidad_id`, `minutos (0..1440)`, `dificultad? (1..5)`, `aprendido?`, `fuente?` (`CURSO`/`DOCUMENTACION`/`PROYECTO`/`LIBRO`/`VIDEO`/`OTRA`), `es_repaso boolean`, `funciona?` (`SI`/`PARCIAL`/`NO`), `en_roadmap boolean` | HU-65, 68. **Proyección** de `check_in.datos` (trigger `sincronizar_sesion_habilidad`); `en_roadmap` es la foto de la habilidad al guardar (false = desvío) |

## Proyectos (HU-62..64)

| Tabla | Columnas | Notas |
|---|---|---|
| `proyecto` | `id`, `user_id`, `area_id`, `nombre`, `estado` (`ACTIVO`/`PAUSADO`/`TERMINADO`), `okr_id?` (OKR vigente) | Migración `crear_proyectos`. El OKR es un `objetivo` TRIMESTRAL con `medicion.tipo = 'OKR'`; sus resultados clave son TRIMESTRALES con `medicion.tipo = 'RESULTADO_CLAVE'` (P-31) |
| `check_in_proyecto` | `id`, `user_id`, `check_in_id` (único), `proyecto_id`, `avance?`, `aprendido?`, `bloqueos?`, `siguiente_paso?`, `horas_profundas numeric(4,1)`, `acerca_meta?` (`SI`/`PARCIAL`/`NO`), `por_que?` | HU-62. **Proyección** de `check_in.datos` (trigger `sincronizar_check_in_proyecto`), como `sesion_lectura` |
| `indicador_avance` | `id`, `user_id`, `proyecto_id`, `objetivo_id` (el OKR), `nombre`, `formula jsonb` (`{ fuente: HORAS_PROFUNDAS, DIAS_CON_AVANCE, ACERCA_META o MANUAL }`), `meta numeric`, `direccion` (`MAS`/`MENOS`), `archivado_en?` | HU-64. El valor semanal se calcula |
| `indicador_semana` | `id`, `user_id`, `indicador_id`, `semana` (lunes), `valor`; único (`indicador_id`, `semana`) | HU-64. Solo para la fuente `MANUAL` |
| `problema` | `id`, `user_id`, `proyecto_id`, `indicador_id?`, `semana` (lunes), `descripcion`, `causa?`, `accion?`, `resuelto_en?`; único (`indicador_id`, `semana`) | HU-64 |

## Mindset y cuerpo

| Tabla | Columnas | Notas |
|---|---|---|
| (en `check_in.datos` del tipo `BIENESTAR`) | `{ animo 1–5, palabra, energia 1–5, enfoque 1–5, funciono, noFunciono, leccion }` | HU-70. Sin tabla propia |
| `comida_ligera` | `id`, `user_id`, `fecha`, `momento` (`DESAYUNO`/`ALMUERZO`/`CENA`/`OTRO`), `porcion` (`MENOS`/`NORMAL`/`MAS`), `nota?` | HU-61. El peso usa `medida_corporal`; la fase vive en `habito.config` |

## Calendario (ADR 0016)

| Tabla | Columnas | Notas |
|---|---|---|
| `bloque_semanal` | `id`, `user_id`, `nombre`, `franja` (`MANANA`/`TARDE`/`NOCHE`), `dias smallint[]`, `desde time`, `hasta time`, `habito_id?` | HU-76 |
| `ajuste_bloque` | `id`, `user_id`, `bloque_id?`, `fecha`, `accion` (`MOVER`/`SALTAR`/`AGREGAR`), `desde?`, `hasta?`, `nombre?` | HU-77 |
| `calendario_conexion` | `user_id` (PK), `refresh_token_cifrado`, `calendario_id`, `estado` (`ACTIVA`/`CAIDA`) | Solo la lee la función `calendario` (`service_role`); el cliente ve solo `estado` por una vista |
| `evento_sincronizado` | `id`, `user_id`, `bloque_id?`, `ajuste_id?`, `fecha`, `google_event_id` | HU-78 |
| `token_personal` | `id`, `user_id`, `nombre`, `hash`, `ultimo_uso?`, `vence_en`, `revocado_en?` | ADR 0019. El token en claro se muestra una sola vez |

## Lectura, proyecto, nutrición

| Tabla | Columnas | Notas |
|---|---|---|
| `libro` | `id`, `user_id`, `titulo`, `autor?`, `paginas_total`, `terminado_en?` | HU-30. Migración `crear_lectura` |
| `sesion_lectura` | `id`, `user_id`, `check_in_id` (único), `libro_id`, `minutos`, `pagina_final`, `capitulo?`, `resumen?` (idea clave), `idea_aplicable?` ("cómo lo aplico"), `citas text[]` | HU-31, 69. **Proyección** de `check_in.datos`: la escribe el trigger `sincronizar_sesion_lectura` al guardar un check-in de un hábito LECTURA (y la borra con `NO_HECHO`); llegar a la última página pone `libro.terminado_en`. Una página mayor que el total se rechaza. El enlace a habilidad o proyecto va en una `nota` (ADR 0018) |
| `conversacion_cliente` (aplazada) | `id`, `user_id`, `check_in_id?`, `negocio`, `ciudad`, `persona_rol`, `problema`, `solucion_actual`, `costo`, `intentos_previos`, `compromiso` (`NINGUNO`/`REUNION`/`REFERIDO`/`PILOTO`/`PAGO`), `citas text[]`, `senal smallint`, `etiquetas text[]` | HU-33..35 |
| `decision` | `id`, `user_id`, `area_id`, `hipotesis`, `a_favor`, `en_contra`, `decision`, `autor`, `reemplaza_id?` | HU-36. Sin `update`: política solo `insert`/`select` |
| `comida_plantilla` / `comida` | `nombre`, `kcal`, `proteina_g`, `carbohidratos_g`, `grasa_g` / + `fecha`, `hora`, `origen` (`MANUAL`/`PLANTILLA`/`IA`) | HU-37, 38 |

## Notificaciones, revisión e IA

| Tabla | Columnas | Notas |
|---|---|---|
| `suscripcion_push` | `id`, `user_id`, `endpoint` (único), `p256dh`, `auth`, `dispositivo?` | ADR 0005. Migración `crear_push` |
| `envio_notificacion` | `id`, `user_id`, `habito_id?`, `fecha_local`, `programado_para`, `enviado_en?`, `resultado` (`ENVIADO`/`SIN_SUSCRIPCION`/`FALLO`/`LIMITE`/`SILENCIO`) | RNF-07. Único por (`habito_id`, `fecha_local`): un recordatorio por hábito y día. El usuario solo lee; escribe la Edge Function |
| `revision_semanal` | `id`, `user_id`, `semana` (lunes), `funciono?`, `no_funciono?`, `prioridades text[]` (máximo 3); único (`user_id`, `semana`) | HU-40. Migración `crear_revision_semanal` |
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
