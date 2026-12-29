# Registro de decisiones

Revisado el 2026-12-26. Aquí está **cada decisión tomada o pendiente** del proyecto, en un solo lugar. Las de producto viven en la tabla "Decisiones" al final de cada archivo de `requisitos/`; las técnicas, en los ADR (`adr/`). Este archivo las junta y dice qué falta.

## Cómo se decide

1. La propuesta se escribe con su regla concreta, las historias que toca y el estado **Por confirmar**.
2. Isaac y Pablo la revisan (en chat, por voz o en el PR) y queda **Confirmada** o **Cambiada** con la fecha.
3. Si es difícil de revertir (tecnología, modelo de datos, integración), además lleva un ADR.
4. Una historia no está lista para construir mientras tenga una decisión **Por confirmar**.

## Resumen

| Grupo | Confirmadas | Por confirmar |
|---|---|---|
| Producto · Gimnasio | 6 | 0 |
| Producto · Proyectos | 8 | 0 |
| Producto · Aprendizaje | 10 | 0 |
| Producto · Lectura | 11 | 0 |
| Producto · Hoy, Historial y Avisos | 8 | 0 |
| Producto · Notas | 8 | 0 |
| Producto · Metas y reportes | 9 | 0 |
| Producto · Primer uso y Ajustes | 9 | 0 |
| Técnicas (ADR 0015–0026) | 12 (aceptadas) | 0 |

**2026-12-26 (Pablo):** se confirman tal cual las 26 propuestas de Notas, Metas y Primer uso y se aceptan los ADR 0015–0025. Cambian dos: **N6** (nota a bloque entra al MVP) y **M9** (exportar el reporte en PDF o imagen entra al MVP), porque el alcance del MVP pasa a ser las 177 historias, incluidas las "Debería". Además, desde ese día programa solo Pablo y fusiona sus PR sin revisión obligatoria (`calidad.md` §5).

## Producto confirmado

### Transversales (diciembre de 2026)

| Decisión | Fecha |
|---|---|
| El calendario (línea de tiempo del día) es el centro; cada bloque abre su herramienta | 16 dic |
| La app no trae datos fijos: todo se configura en el primer uso y se edita | 16 dic |
| Los números los calcula el código; la IA solo propone y redacta | 16 dic |
| "La app sugiere, tú decides": nada se aplica solo | 16 dic |
| Constancia = % de los últimos 28 días, sin rachas (ADR 0010) | 16 dic |
| Solo suenan los recordatorios; logros y resúmenes van a la bandeja | 22 dic |
| Google Calendar entra en el MVP | 22 dic |
| El asistente es Claude vía MCP; la app no tiene chat propio en el MVP | 26 dic |
| App móvil con Expo (se usan las recomendaciones técnicas propuestas) | 26 dic |
| Fuera del MVP: Universidad, Finanzas, Alimentación | 17–22 dic |

### Por sección

- **Gimnasio** (6, 17 dic): total de fuerza = suma del 1RM de los ejercicios elegidos; alimentación fuera del MVP; RIR obligatorio y usado en el 1RM; sin ritmo de peso "sano" por defecto; metas con valor concreto e incremento por ejercicio; volumen y series efectivas (RIR ≤ 3, configurable). → [HU-GYM](requisitos/HU-GYM-gimnasio.md#decisiones-tomadas)
- **Proyectos** (8, 17 dic): máximo 3 activos; Negocio o Personal; OKR obligatorio con 1–4 KR por trimestre; Kanban con límite de 3 En curso; meta de horas obligatoria sin valor por defecto; aviso de bloqueo a los 5 días; revisión el domingo; % del OKR = promedio simple. → [HU-PRO](requisitos/HU-PRO-proyectos.md)
- **Aprendizaje** (10, 22 dic): máximo 3 habilidades; meta obligatoria (ruta, examen o entregable); ruta como grafo; tarjetas FSRS con retención 90 %; subir de nivel solo con evidencia; 5 niveles; meta semanal de horas obligatoria; una tarea de proyecto puede ser evidencia; tope de 30 repasos y 10 nuevas; Universidad fuera. → [HU-APR](requisitos/HU-APR-aprendizaje.md)
- **Lectura** (11, 22 dic): objetivo diario de páginas definido por el usuario; máximo 2 en Leyendo; páginas o minutos; notas con tipo y página; resumen obligatorio al cerrar; ficha final obligatoria; 3 Ideas para hoy; notas a tarjetas; dejar sin culpa; sin meta anual (opcional por mes o trimestre); libro ligado a una habilidad. → [HU-LEC](requisitos/HU-LEC-lectura.md)
- **Hoy, Historial y Avisos** (8, 22 dic): revisar plan con todas las secciones, repasos e Ideas para hoy; cierre con el último bloque o a las 21:00; Organiza tu día completo hasta mediodía y corto después; la app avisa de bloques cruzados y nunca mueve sola; avisos 5 min antes, máximo 5 al día, silencio 22–06, todo configurable; historial de mes en verdes; Google Calendar en el MVP; sincronización en un solo sentido para editar. → [HU-HOY](requisitos/HU-HOY-hoy-historial-avisos.md)

## Producto confirmado el 26 de diciembre (26)

Se confirmaron tal como estaban propuestas, salvo N6 y M9 (cambiadas ese día).

### Notas transversales

| # | Tema | Propuesta |
|---|---|---|
| N1 | Enlace automático | Una nota creada dentro de una pantalla o bloque se enlaza sola; desde el + general va a la Bandeja |
| N2 | Varios enlaces | Una nota puede enlazarse a varios objetos de cualquier sección |
| N3 | Reutilizar | Notas de lectura y tarjetas FSRS son notas con campos extra |
| N4 | Etiquetas | Solo las que crea el usuario; sin carpetas ni etiquetas de fábrica |
| N5 | Sugerencias de IA | Hasta 3 enlaces y 3 etiquetas; nada se aplica sin tu toque |
| N6 | Conversiones en MVP | Nota → tarea, nota → tarjeta y nota → bloque (**cambiada** el 26 dic: nota → bloque entra al MVP) |
| N7 | Resumen de noche | Tarjeta "Notas de hoy" con las 3 más recientes y las pendientes de ordenar |
| N8 | Borrado | 30 días en Borradas antes de eliminarse |

### Metas y reportes

| # | Tema | Propuesta |
|---|---|---|
| M1 | Umbrales de estado | A tiempo ≥ 90 % del esperado; en riesgo 70–90 %; atrasada < 70 %; editables |
| M2 | Metas sin fecha | Su estado sale de la constancia de 28 días |
| M3 | Edición | El panel solo lee; cada meta se edita en su módulo |
| M4 | Visión de vida | Opcional, hasta 3 propósitos; cada meta se enlaza a uno |
| M5 | Reporte semanal | Domingo 20:00, después de las revisiones de cada módulo; a la bandeja sin sonar |
| M6 | Diagnóstico | Una frase de IA con números del código; plantilla si no hay IA |
| M7 | Constancia global | Bloques cumplidos ÷ planeados en 28 días, mismo peso por bloque; días sin plan no cuentan |
| M8 | Balance de horas | Solo bloques de Life OS; naranja si un área queda bajo el 70 % |
| M9 | Exportar y compartir | PDF o imagen **en el MVP** (cambiada el 26 dic); compartir eligiendo áreas, sin notas ni títulos por defecto |

### Primer uso y Ajustes

| # | Tema | Propuesta |
|---|---|---|
| A1 | Duración | 6 pasos, unos 3 minutos; cada paso se puede saltar |
| A2 | Áreas al empezar | Todas apagadas; tú eliges |
| A3 | Configuración mínima | Ciclo, proyecto con meta de horas, habilidad con nivel, objetivo de páginas |
| A4 | Horario base | Despertar y cierre (21:00 sugerido), con horario de fin de semana opcional |
| A5 | Pasos saltados | Tarjeta en Hoy que se puede cerrar; luego "Sin configurar" en Ajustes |
| A6 | Pausar un área | Datos guardados; la constancia no cuenta los días en pausa |
| A7 | Cuenta | Google o correo, o sin cuenta en un teléfono y crearla después |
| A8 | Conflictos sin conexión | Gana el cambio más reciente y se avisa en la bandeja |
| A9 | Exportar y borrar | JSON o CSV; borrar pide escribir BORRAR y ofrece exportar antes |

### Construcción de R1 (Pablo, 29 dic)

| # | Tema | Decisión |
|---|---|---|
| R1-1 | Días de descanso | Cuentan para completar el ciclo de gimnasio, no para la constancia de 28 días (precisa HU-GYM-07.4 y M7) |
| R1-2 | Áreas sin herramienta todavía | Proyectos, Aprendizaje y Lectura tienen en R1 un bloque con título y cierre simple (Hecho, En parte, No lo hice); R2 y R3 lo cambian por su herramienta |
| R1-3 | Prueba en Android | Al final de R1, en el emulador; después, en el teléfono de Pablo |

## Técnicas (ADR aceptadas el 26 dic)

| ADR | Decisión | Qué falta para validarla en la práctica |
|---|---|---|
| 0015 | Expo, Android primero | Crear `app/` y anotar versiones (R0.2) |
| 0016 | NativeWind + tokens + componentes base | Prueba con la línea de tiempo |
| 0017 | SQLite local + motor de sincronización | Prueba de concepto de un día (R0.6) |
| 0018 | Notificaciones locales | Prueba con límite y silencio en un Android real |
| 0019 | Bloque como unidad | Aprobar junto con `datos.md` |
| 0020 | Cálculos con una fuente y resúmenes guardados | Aprobar junto con `datos.md` |
| 0021 | Claude vía MCP | Conectar la fase 1 cuando R2 esté en uso |
| 0022 | Google Calendar en un sentido | Proyecto en Google Cloud y permisos |
| 0023 | Hooks + CI + SonarQube Cloud | Crear el proyecto en SonarQube Cloud y los secretos |
| 0024 | EAS + pistas de Play | Cuenta de Play; reunir 12 testers |
| 0025 | Un solo repositorio | — |
| 0026 | Integrar la v2 en `life-os` y reiniciar las migraciones | — |

## Supuestos que se pueden cambiar

Energía en tres niveles; huecos desde 30 minutos; avisos vistos que se borran a los 30 días; bloques en Google con solo título y área; 10 colores de área; kg por defecto; semana desde el lunes; cambios de horario desde el día siguiente; nombres de los niveles de habilidad; los tres tipos de nota de lectura; las 3 Ideas para hoy.
