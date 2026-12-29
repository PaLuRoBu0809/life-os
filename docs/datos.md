# Modelo de datos

Revisado el 2026-12-26. Decisiones: ADR 0004 (núcleo + tablas por sección), 0017 (local-first), 0019 (bloque como unidad) y 0020 (resúmenes guardados). Este documento es el plan: las tablas se crean con migraciones a medida que se construye cada release.

## Reglas para todas las tablas

- `id uuid primary key` **generado en el teléfono** (sincronización idempotente). Si hay una sola fila por usuario (`perfil`, `config_avisos`), `id = user_id`. En `dia` y `area_config` el id se calcula con el usuario y la fecha o el área.
- `user_id uuid not null references auth.users` + **RLS** con `user_id = auth.uid()` y prueba con dos usuarios.
- `creado_en timestamptz`, `actualizado_en timestamptz` (lo pone el teléfono; gana el más reciente, con el trigger `conservar_mas_reciente`) y `borrado_en timestamptz null` (borrado lógico para que se sincronice).
- El cliente puede leer, insertar y actualizar; **no** borrar filas. Sin sesión no hay acceso.
- Una llave foránea a otra tabla del usuario incluye `user_id`, porque RLS no revisa las llaves foráneas.
- Fechas del día como `date` en la zona horaria del usuario; instantes como `timestamptz`.
- Estados como `text` con `check (estado in (...))`, espejados en enums de TypeScript.
- Cada tabla y cada columna no obvia lleva `COMMENT ON` en español: Claude lo lee por MCP (ADR 0021).
- La misma tabla existe en SQLite (esquema local en `app/src/shared/datos/esquema.ts`) y en Postgres; cambian juntas en el mismo PR.

## Diagrama del núcleo

```mermaid
erDiagram
  perfil ||--o{ dia : tiene
  dia ||--o{ bloque : contiene
  bloque }o--o| sesion_gym : abre
  bloque }o--o| tarea : abre
  bloque }o--o| tema : abre
  bloque }o--o| libro : abre
  dia ||--o| resumen_dia : cierra
  nota ||--o{ nota_enlace : enlaza
  nota_enlace }o--|| bloque : "a cualquier objeto"
  perfil ||--o{ aviso : recibe
  perfil ||--o{ evento_externo : "lee de Google"
```

## Núcleo

| Tabla | Para qué | Columnas clave | Historias |
|---|---|---|---|
| `perfil` | Datos de la cuenta | `nombre`, `zona_horaria`, `hora_despertar`, `hora_cierre` (21:00), `horario_fin_semana jsonb`, `hora_limite_organiza` (12:00), `primer_uso jsonb` (pasos hechos y saltados), `unidad_peso`, `formato_hora`, `primer_dia_semana` | HU-AJU-01, 03, 06, 12, 14, 17, HU-HOY-01 |
| `area_config` | Áreas activas y su color | `area`, `estado` (`activa`, `pausa`, `apagada`), `color`, `pausada_desde` | HU-AJU-02, 13, 16 |
| `dia` | Un día del usuario | `fecha`, `estado` (`pendiente`, `en_curso`, `cerrado`), `energia` (`baja`, `normal`, `alta`), `horas_sueno`, `bloque_foco_id`, `idea_aplicada bool`, `hora_despertar`, `hora_cierre`, `hora_limite_organiza` (las de ese día; vacías = las del perfil), `cerrado_en` | HU-HOY-01..06, 13..15 |
| `bloque` | La unidad del calendario | `dia_id`, `inicio`, `fin`, `area`, `titulo` (lo que se ve en Hoy), `objeto_tipo`, `objeto_id`, `estado` (`planeado`, `en_curso`, `hecho`, `parcial`, `sin_cerrar`, `movido`, `quitado`), `resultado jsonb` (`resumen`: el texto que muestra Hoy; `detalle`: el del resumen de noche; `minutos`: tiempo real, si se midió; `motivo`: `no_hecho` si se marcó "No lo hice"), `origen` (`plan`, `sugerencia`, `registro_rapido`), `id_evento_google` | HU-HOY-03, 07..12 |
| `evento_externo` | Eventos leídos de Google (solo lectura) | `calendario_id`, `id_google`, `titulo`, `inicio`, `fin`, `actualizado_google` | HU-HOY-21, 22, 24 |
| `aviso` | Bandeja | `grupo` (`para_actuar`, `logros`), `tipo`, `texto`, `ruta`, `visto_en` (se borra a los 30 días) | HU-HOY-19, HU-AJU-19 |
| `config_avisos` | Ajustes de avisos | `tipos jsonb`, `anticipacion_min` (5), `limite_diario` (5), `silencio_desde` (22:00), `silencio_hasta` (06:00) | HU-HOY-18, 20 |

## Gimnasio

| Tabla | Columnas clave |
|---|---|
| `ejercicio` | `nombre`, `grupo_principal`, `grupo_secundario`, `descanso_seg` (120), `vibrar_descanso`, `incremento_kg` (2,5). El mismo en todas las rutinas |
| `rutina`, `rutina_ejercicio` | `nombre` y `color`; `orden` y `series` (3) de cada ejercicio. Sin pesos: salen del historial |
| `ciclo` | Una fila por usuario: `pasos jsonb`, un elemento por día con el id de la rutina o `null` si es Descanso |
| `ciclo_dia` | Una fila por `fecha` que la persona fijó: `vuelta`, `orden`, `total`, `rutina_id` (null = Descanso), `estado` (`previsto`, `hecho`, `faltado`, `saltado`), `recupera`. Los demás días se calculan desde el anterior |
| `fase_gym` | `fecha` desde la que rige y `fase` (`volumen`, `definicion`, `mantenimiento`) |
| `sesion_gym` | Una por bloque: `bloque_id`, `rutina_id`, `inicio`, `fin` |
| `sesion_ejercicio` | Copia de la rutina al empezar: `sesion_id`, `ejercicio_id`, `orden`, `series`, `terminado`, y el objetivo de hoy y el de la próxima vez (`objetivo_*`, `proximo_*`: peso, reps y RIR) |
| `serie` | `sesion_id`, `ejercicio_id`, `hecha_en` (da el orden), `peso_kg` (0 = corporal), `reps`, `rir` (**obligatorio**, 0–5+), `descanso_seg`, `uno_rm_estimado` |
| `meta_gym` | tipo (`fuerza`, `constancia`, `fisico`), `estado` (`activa`, `pausada`, `cerrada`), `ejercicio_id`, `inicio`, `valor_inicial`, `valor`, `fecha`, `incluir_en_total`, `niveles jsonb` (solo los escritos a mano). El avance se calcula |
| `medida_cuerpo` | Una fila por `fecha`: `peso_kg`, `cintura_cm`, `cuello_cm`, todas opcionales. El % de grasa se calcula |
| `config_gym` | `estatura_cm`, `umbral_rir` (serie efectiva: RIR ≤ 3), `asistente_cerrado`, `recordar_medidas` |

## Proyectos

| Tabla | Columnas clave |
|---|---|
| `proyecto` | `nombre`, `tipo` (`negocio`, `personal`), `estado` (`activo`, `pausado`, `cerrado`, `archivado`), `meta_horas_semana` (**obligatoria**) |
| `okr`, `resultado_clave` | trimestre; 1 a 4 resultados clave con `inicial`, `meta`, `actual`, `unidad` (incluye dinero y clientes en Negocio) |
| `tarea` | `proyecto_id`, `columna` (`por_hacer`, `en_curso`, `hecho`), `estrella`, `bloqueada_desde`, `hito_id` |
| `hito` | `nombre`, `fecha`, `cumplido_en` |
| `revision_proyecto` | semana, lo hecho, prioridades |

## Aprendizaje

| Tabla | Columnas clave |
|---|---|
| `habilidad` | `nombre`, `estado`, `nivel_actual`, `nivel_meta` (5 niveles), `tipo_meta` (`ruta`, `examen`, `entregable`), `fecha_meta`, `meta_horas_semana` |
| `tema`, `tema_prerrequisito` | grafo de la ruta, `etapa`, `estado` |
| `recurso` | `tema_id`, tipo, enlace, `libro_id` opcional |
| `evidencia` | `habilidad_id`, `nivel`, descripción, `tarea_id` opcional (decisión 8) |
| `tarjeta` | `tema_id`, `nota_id` opcional, pregunta, respuesta, **estado FSRS** (`due`, `stability`, `difficulty`, `reps`, `lapses`, `state`) |
| `repaso` | `tarjeta_id`, `calificacion`, `fecha` |
| `config_aprendizaje` | `retencion_deseada` (0,90), `tope_repasos` (30), `tope_nuevas` (10) |

## Lectura

| Tabla | Columnas clave |
|---|---|
| `libro` | `titulo`, `autor`, `formato` (`fisico`, `ebook`, `audio`), `paginas` o `minutos`, `estado` (`por_leer`, `leyendo` máx. 2, `terminado`, `dejado`), `proposito` (`estudiar`, `disfrutar`), `habilidad_id`, `tema_id` |
| `sesion_lectura` | `bloque_id`, `libro_id`, `pagina_inicio`, `pagina_fin` o minutos, `resumen` (**obligatorio**) |
| `ficha_libro` | ideas (3 o 1), acción, calificación |
| `config_lectura` | `objetivo_paginas_dia` (**obligatorio**), `objetivo_minutos_dia`, meta de libros por periodo |

Las notas de lectura son filas de `nota` con `tipo_lectura` (`cita`, `idea`, `pregunta`) y `pagina`/`minuto`.

## Notas

| Tabla | Columnas clave |
|---|---|
| `nota` | `texto`, `fijada`, `archivada_en`, `editada_en`, `foto_ruta`, campos de lectura opcionales |
| `nota_enlace` | `nota_id`, `objeto_tipo`, `objeto_id` (varios por nota; sin enlaces = Bandeja) |
| `etiqueta`, `nota_etiqueta` | solo las que crea el usuario |

## Metas, reportes y resúmenes (ADR 0020)

| Tabla | Qué guarda |
|---|---|
| `resumen_dia` | Una fila por fecha: `planeados`, `hechos`, `parciales`, `cumplimiento` (%), `minutos`, `areas jsonb` (lo mismo por área y `resultado`, un texto corto) y `version_formula`. Se rehace cuando cambia un bloque de los últimos 29 días |
| `resumen_semana` | lo mismo por semana + diagnóstico de una línea + flechas contra la anterior |
| `estado_meta` | por meta de cualquier sección: `avance`, `esperado_hoy`, `estado` (`a_tiempo` ≥ 90 %, `en_riesgo` 70–90 %, `atrasada` < 70 %) |
| `proposito` | visión de vida opcional (hasta 3), `meta_enlace` a una meta |

## Cuenta e integraciones (solo servidor)

| Tabla | Nota |
|---|---|
| `conexion_google` | tokens cifrados; **sin** políticas de lectura para el cliente |
| `canal_google` | canales `watch`, `sync_token`, vencimiento |
| `uso_ia` | modelo, tokens, fecha (tope diario) |

## Vistas para Claude (solo lectura)

`v_hoy` (bloques de hoy con su resultado), `v_series_recientes`, `v_lectura_por_dia`, `v_horas_por_area_semana`. Sumas y filtros simples; ninguna reimplementa una fórmula de dominio (ADR 0020).

## Fórmulas (con vectores en `contracts/`)

| Fórmula | Definición | Vector |
|---|---|---|
| 1RM estimado | `peso × (1 + (reps + RIR) / 30)`; por ejercicio y día se toma la serie con el mayor; no cuenta si reps + RIR > 12 ni con peso corporal | `vectores-fuerza.json` |
| Volumen | `Σ peso × reps` de las series | `vectores-fuerza.json` |
| Serie efectiva | `rir ≤ umbral` (3 por defecto) | `vectores-fuerza.json` |
| Números del día | `cumplimiento = (hechos + 0,5 × parciales) ÷ planeados`; lo registrado aparte suma tiempo, no plan; sin cerrar cuenta lo planeado en proyectos y aprendizaje | `vectores-dia.json` |
| 1RM actual | el mejor de las últimas 3 sesiones del ejercicio; estancado = 3 sesiones sin superar la mejor marca de 3 meses | — |
| Meta de gimnasio | esperado hoy = línea recta entre el inicio, los niveles escritos y la meta; estado = avance ÷ esperado (90 / 70); ritmo = lo que falta ÷ meses | `vectores-metas.json` |
| Series por músculo | efectivas: 1 al grupo principal y 0,5 al secundario; bajo = menos de la mitad del promedio de los demás | `vectores-volumen.json` |
| Constancia | bloques `hecho` (+ 0,5 × `parcial`) ÷ bloques planeados, últimos 28 días; hoy entra al cerrar el día; días sin plan y áreas en pausa no cuentan | `vectores-constancia.json` |
| % del OKR | promedio simple del avance de sus resultados clave | `vectores-okr.json` (nuevo) |
| Estado de meta | avance ÷ esperado a hoy, con umbrales 90 / 70 | `vectores-metas.json` (nuevo) |
| Páginas necesarias por día | páginas pendientes del periodo ÷ días restantes | `vectores-lectura.json` (nuevo) |
| Límite de avisos | primeros 5 del día fuera de 22–06 suenan; el resto va a la bandeja | `vectores-avisos.json` |
| Próximo repaso | FSRS (`ts-fsrs`) con la retención deseada | pruebas de `ts-fsrs` |

Los vectores `vectores-estudio.json` y `vectores-kpis.json` son de la versión anterior y se revisan en R1.
