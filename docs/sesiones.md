# Plan por sesiones (una etapa = una ventana de contexto)

Creado el 2026-12-26. Parte el MVP completo (las 177 historias, incluidas las "Debería") en **etapas del tamaño de una sesión de Claude Code**. `docs/tareas.md` dice en qué etapa vamos; este archivo tiene el detalle de cada una.

> **Este archivo no se importa en `CLAUDE.md`** a propósito. En cada sesión se lee **solo la ficha de la etapa actual**, con `/lifeos-dev:etapa N` o con `Grep "^## E<N> "`.

## Protocolo de una sesión

1. **Abrir** una ventana nueva en la carpeta del repo, en `main` actualizado (`git pull`).
2. **Cargar:** `/lifeos-dev:etapa N`. Lee la ficha N, la **nota de traspaso** de la etapa anterior y solo las historias de la ficha (por ID, con `Grep` y `offset`; nunca un archivo de `requisitos/` completo). Si hay pantalla, lee solo los mockups de esa etapa en `docs/diseno/mockups/<sección>/` (copia local, ver `diseno.md`). Donde una ficha dice "canvas", se lee esa copia.
3. **Construir** en `dev/<tema>`: spec → plan → tareas → código (`especificar`, `planear`, `implementar`). La spec va en `specs/NNN-nombre/`, con NNN = número de etapa en 3 dígitos (E5 → `005-supabase-nucleo`).
4. **Verificar** el criterio de salida de la ficha: `npm run lint && npm run typecheck && npm test` en `app/`, `supabase db reset` si hay migraciones y prueba en el Android si hay pantalla.
5. **Cerrar:**
   - Marcar la etapa en `docs/tareas.md` y mover "Etapa actual".
   - Llenar la **nota de traspaso** de la ficha (máximo 10 líneas: qué quedó, decisiones provisionales, deudas, lo que la siguiente etapa debe saber).
   - Agregar una fila a la bitácora.
   - Commit Conventional, PR, merge por Pablo y `git pull`.
6. **Ventana nueva** para la siguiente etapa. No se encadenan dos etapas en la misma ventana. Excepción: Pablo pidió construir la R1 de corrido (2026-12-29), con un PR encadenado por etapa y la prueba en Android al final.

Si una etapa no cabe en una sesión, se parte (ENa, ENb) aquí mismo y se sigue en otra ventana. Si se descubre que falta algo de una etapa anterior, se anota en la nota de traspaso y se agrega como primer paso de la siguiente.

## Lo que Pablo prepara (pasos manuales)

| Antes de | Qué |
|---|---|
| E1 | Cuenta de SonarQube Cloud con GitHub (`palurobu0809_life-os`), `SONAR_TOKEN` en los secretos |
| E5 | Docker Desktop corriendo; proyectos de Supabase `life-os-dev` y `life-os` (São Paulo); `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF` |
| E6 | Cliente OAuth de Google para Supabase Auth (Android) |
| E9 | Cuenta de PowerSync (plan gratuito) conectada a `life-os-dev`; para la E8 basta el servicio local |
| E9 | Cuenta de Expo, `EXPO_TOKEN`, Android con depuración USB o el cliente de desarrollo instalado |
| E31 | 10 USD de créditos en OpenRouter con entrenamiento desactivado (P-03, P-10) |
| E36 | Proyecto en Google Cloud con la API de Calendar y la pantalla de consentimiento |
| E40 | Cuenta de Google Play (P-08), política de privacidad publicada |

Autenticar los MCP de `expo` y `supabase` con `/mcp` en una sesión interactiva antes de las etapas que los usan (E2 en adelante y E5 en adelante).

---

# R0 · Fundaciones móviles

## E1 · CI en verde con `app/` vacía [R0.1]
- **Objetivo:** que la CI, SonarQube y la protección de `main` funcionen antes de escribir la app.
- **Lee:** `docs/calidad.md`, `.github/workflows/ci.yml`, `sonar-project.properties`.
- **Construye:** ajustes para que cada job pase sin `app/` (lo dice `calidad.md` §3); `web` solo si se toca. Protección de `main` con `gh api`: PR obligatorio, 0 aprobaciones, checks requeridos e historial lineal.
- **Salida:** un PR de prueba con todos los checks obligatorios en verde y `SONAR_TOKEN` guardado. El quality gate se ve en la E2: la CI no activa Sonar hasta que existe `app/`.
- **Traspaso:** `main` exige PR, historial lineal y los checks `higiene`, `app`, `datos`, `funciones` y `sonar`; se fusiona con squash o rebase. Falta `SONAR_TOKEN`: sin él, `sonar` pasa sin analizar. Revisión de Dependabot en `specs/001-ci-base/plan.md`. Vercel sigue conectado y falla en cada PR (no es obligatorio): Pablo decide si lo desconecta.

## E2 · App Expo base [R0.2]
- **Objetivo:** `app/` creada con las herramientas de calidad.
- **Lee:** ADR 0015, `docs/arquitectura.md` (estructura de `app/`), skill `feature-movil`.
- **Construye:** `npx create-expo-app@latest app` con TypeScript estricto y Expo Router; ESLint (`eslint-config-expo`) y Prettier; Jest (`jest-expo`) y Testing Library; scripts `lint`, `typecheck` y `test`; `app.json` con "Life OS" y `co.lifeos.app`; carpetas `src/shared` y `src/features` vacías. Versiones anotadas en ADR 0015.
- **Salida:** `npx expo-doctor` limpio; lint, typecheck y una prueba de humo en verde; job `app` de la CI en verde; quality gate de SonarQube visible en el PR.
- **Traspaso:** `app/` con SDK 58, rutas en `app/app/` (no crear `app/src/app/`). `app/app/index.tsx` es provisional hasta la E6; ícono y arranque son los de la plantilla. `jest.config.js` normaliza `c:\` a `C:\`: sin eso React se carga dos veces. Después de `expo install … -- --dev` revisar que quede en `devDependencies`. No usar `npm audit fix --force`. Pendiente: ver el quality gate cuando exista `SONAR_TOKEN`.

## E3 · Tokens y componentes simples [R0.3a]
- **Objetivo:** el sistema visual (ADR 0016).
- **Lee:** `docs/diseno.md` completo y ADR 0016.
- **Construye:** NativeWind; `src/shared/ui/tokens.ts` como fuente única (colores por área, neutros, estados y tipografía), con estructura lista para el tema oscuro; Inter; `Tarjeta`, `TarjetaArea`, `Chip`, `BarraProgreso`, `Anillo`, `Pasos`, `Vacio`, `Aviso`, `Encabezado`, `BarraInferior`, `BotonFlotante`. Cada uno con prueba de render y `accessibilityLabel` donde haga falta (DR-09).
- **Salida:** una pantalla de muestra con todos los componentes; ningún color suelto (DR-10).
- **Traspaso:** todo se importa de `@/shared/ui`; `/muestra` es el catálogo (solo en desarrollo). El peso de letra va en la propiedad `peso` de `Texto`, no en `className`: con dos clases `font-*` gana la equivocada. Los íconos se importan de `lucide-react-native/icons/<nombre>`. `inlineRem: 16` en `metro.config.js` mantiene los espacios en múltiplos de 4. Pendiente: ver NativeWind y la muestra en un Android; solo se vieron en Chrome. `BarraInferior` aún no navega.

## E4 · Componentes compuestos [R0.3b]
- **Lee:** `docs/diseno.md` (componentes y reglas DR) y el traspaso de E3.
- **Construye:** `HojaInferior`, `Dialogo`, `TarjetaDeshacer`, `Grafica` (victory-native, con ejes y fechas completas, DR-03), y `LineaDeTiempo`, `Bloque`, `MarcaAhora`, `HuecoLibre` **sin gestos** (los gestos van en E13).
- **Salida:** la muestra pinta un día ficticio con bloques, hueco y marca de ahora; pruebas en verde.
- **Traspaso:** las horas de la línea de tiempo van en minutos desde la medianoche (`Tramo`); si un bloque cruza la medianoche, `fin` pasa de 1440. Los estados están en `@/shared/bloques/bloque`. No subir `victory-native` de la 42: desde la 43 instala un segundo Skia. En Jest las gráficas están simuladas. Pendiente: ver la muestra en un Android; el Expo Go del emulador es el 57 y no abre el SDK 58.

## E5 · Supabase: esquema núcleo [R0.4]
- **Objetivo:** primeras migraciones v2 sobre un esquema limpio (ADR 0026).
- **Lee:** `docs/datos.md` (reglas y Núcleo), skill `supabase-datos`, `web/src/test/rls.ts` (referencia).
- **Construye:** primero una migración de limpieza que borra con `drop … cascade` las tablas, funciones y tipos de las 10 migraciones de la PWA (incluido `perfil` y su trigger). Después, migraciones nuevas de `perfil` (con las columnas de `datos.md` y silencio 22–06), `area_config`, `dia`, `bloque`, `aviso` y `config_avisos`, con RLS, `COMMENT ON` y trigger de perfil. Ayudante de prueba RLS con dos usuarios. Tipos generados.
- **Salida:** `supabase db reset` aplica; pruebas RLS con dos usuarios en verde; job `datos` en verde.
- **Traspaso:** las pruebas contra la base van aparte: `npm run test:integracion` (archivos `*.integracion.test.ts`), con Supabase local encendido; `SUPABASE_WORKDIR` apunta a otra instancia. Tabla nueva: seguir la plantilla de la skill `supabase-datos`. El perfil lo crea un trigger con `actualizado_en` en 1970. **No correr `supabase db reset` en el PC de Pablo sin preguntar:** su base local tiene una cuenta que no es de prueba; se usó una instancia aparte. Pendiente para la E8: ids iguales en dos teléfonos para `dia` y `area_config`.

## E6 · Autenticación [R0.5]
- **Historias:** HU-AJU-18 (criterio 1), parte de HU-AJU-12.
- **Lee:** las historias, ADR 0003 y `docs/integraciones.md` (Supabase).
- **Construye:** cliente Supabase en `shared/supabase`, sesión en `expo-secure-store`, portada con Google y correo (código de 6 dígitos), cerrar sesión y saludo "Hola, <nombre>".
- **Salida:** iniciar y cerrar sesión en el emulador o el teléfono; pruebas de la capa de cuenta.
- **Traspaso:** la feature `cuenta` es el modelo de capas (puertos en `application/`, adaptadores en `infrastructure/`, conectados en `preparar-cuenta.ts`). `useEstadoDeCuenta` dice si hay cuenta. `PantallaInicio` es provisional. El código por correo se prueba con el buzón local (`SUPABASE_BUZON`). Pendiente: cliente OAuth de Google, configurar Auth en la nube (`integraciones.md`) y ver las pantallas en un Android.

## E7 · Prueba de concepto local-first [R0.6a]
- **Objetivo:** cerrar P-09 (PowerSync o WatermelonDB) con evidencia.
- **Lee:** ADR 0017 y RNF-06 y RNF-08.
- **Construye:** prueba mínima con la tabla `bloque`: escribir 20 filas sin red, reconectar y verificar en Supabase que no hay pérdidas ni duplicados. Comparar costo del plan gratuito y complejidad.
- **Salida:** P-09 decidida en `preguntas-abiertas.md` y ADR 0017 actualizado con la elección.
- **Traspaso:** gana PowerSync. La subida es nuestra (upsert a Supabase) y tiene que poder repetirse sin duplicar. El conflicto lo resuelve el trigger de la E5; PowerSync no avisa cuál se reemplazó, así que ese aviso se construye en la E8. En pruebas, `@powersync/node` abre un SQLite real.

## E8 · Capa de datos y acciones [R0.6b]
- **Historias:** HU-AJU-18 (criterios 2–3), HU-AJU-19.
- **Lee:** ADR 0017, `docs/arquitectura.md` (reglas de la vista y capas) y el traspaso de E7.
- **Construye:** `shared/datos` (esquema local espejo de las migraciones y sincronización); patrón `application/acciones.ts` (Zod → dominio → SQLite) documentado con un ejemplo real (`perfil`); conflicto "gana el más reciente" con aviso en `aviso`; marca "pendiente de subir"; uso sin cuenta que se sube al crearla.
- **Salida:** pruebas de acciones; prueba manual en modo avión.
- **Traspaso:** cómo leer y escribir está en `arquitectura.md` (Datos en el teléfono). Las pruebas que tocan SQLite piden `@jest-environment ./src/shared/pruebas/entorno-sqlite.js` y usan un SQLite real; las de integración necesitan `node scripts/powersync-local.mjs iniciar`. Pendiente: cuenta de PowerSync, prueba en modo avión en un teléfono y, en la E35, los botones "Usar el anterior" y "Dejar así" del mockup: hoy el aviso dice cuál quedó, pero no guarda el valor reemplazado.

## E9 · EAS y cliente de desarrollo [R0.7]
- **Lee:** ADR 0024, `app/eas.json` y `.github/workflows/eas-preview.yml`.
- **Construye:** `eas.json` con `development`, `preview` y `production`; build de desarrollo instalado en el Android de Pablo; `eas-preview` comentando el enlace en el PR.
- **Salida:** la app abre en el teléfono desde el cliente de desarrollo; el PR muestra el enlace de vista previa.
- **Traspaso:** configurado sin cuenta; los pasos para conectarla están en `integraciones.md` (Expo / EAS). `expo prebuild` genera el proyecto Android sin errores, pero **la compilación nativa no se ha probado**: el primer build es el que confirma `op-sqlite`, Skia y Reanimated juntos. Expo Go no sirve para esta app.

## E10 · Recordatorios locales [R0.8] · Cierre R0
- **Historias:** base de HU-HOY-18.
- **Lee:** ADR 0018 y la skill `notificaciones-push` (corregirla si contradice al ADR 0018).
- **Construye:** `avisos/domain/programar.ts` (límite 5, silencio 22–06, el resto a la bandeja) con `contracts/vectores-avisos.json` generado por código; adaptador con `expo-notifications`.
- **Salida (cierre R0):** en el Android aparece "Hola, <nombre>" con la línea vacía de hoy y una notificación de prueba programada que respeta el silencio. CI y gate en verde.
- **Traspaso:** todo recordatorio pasa por `programarRecordatorios` (`features/avisos`), que recibe **el día completo** y reemplaza lo programado. Para la E14: guardar cuántos sonaron ya (`yaSonaron`; hoy vale 0), llamarla al cambiar un bloque, y decidir si el aviso entra a la bandeja al programar (como ahora) o a su hora. Falta también abrir la herramienta del bloque al tocar la notificación. `PantallaInicio`, `LineaDeHoy` y `ProbarRecordatorio` son provisionales (E12 y E14). **Sin probar en un Android**: necesita el build de la E9.

# R1 · Hoy + Gimnasio

## E11 · Primer uso mínimo [R1.1]
- **Historias:** HU-AJU-01, 02, 03, 05, 06.
- **Lee:** esas historias, decisiones A1–A5 y la página del canvas "Primer uso y Ajustes" (pantallas de bienvenida, áreas, horario y permiso).
- **Construye:** feature `primer-uso`: bienvenida, áreas (todas apagadas), horario base con fin de semana, permiso de notificaciones y pasos saltados con tarjeta en Hoy.
- **Salida:** recorrido completo en el teléfono; datos en `perfil` y `area_config`.
- **Traspaso:** el avance vive en `perfil.primer_uso` y guarda los pasos **hechos**: agregar uno en `PASOS` (`primer-uso/domain/recorrido.ts`) lo deja pendiente a quien ya terminó. Las áreas y el horario son de `features/ajustes` (`useAreasActivas`, `useHorario`, `horasDelDia`). `CampoHora` e `Interruptor` son nuevos en `shared/ui`. "Listo" abre Hoy; en la E14 debe abrir Organiza tu día. El cierre no puede pasar de la medianoche. Corregido de la E8: un perfil sin nombre no subía al crear la cuenta. **Sin probar en un Android.**

## E12 · Hoy en vivo: línea de tiempo [R1.2a]
- **Historias:** HU-HOY-07, 08, 09, 11.
- **Lee:** esas historias, ADR 0019, `arquitectura.md` (contrato `ProveedorDeBloques`) y canvas "Hoy" (HdHoy).
- **Construye:** `shared/fechas` ("hoy" local, semana desde el lunes, 28 días); `shared/bloques` (contrato); `hoy/domain/huecos.ts` (≥ 30 min) y cruces, con pruebas; acciones de `dia` y `bloque`; pantalla Hoy con línea, marca de ahora, huecos, cruces en naranja y toque que abre la ruta de herramienta.
- **Salida:** Hoy pinta en ≤ 1 s desde SQLite (RNF-05); pruebas de huecos y cruces.
- **Traspaso:** un bloque se crea, mueve y cierra solo con las acciones de `features/hoy` (`crearBloque`, `moverBloque`, `cerrarBloque`); el día se crea solo con el primer bloque. `buscarCruces` y `siguienteHueco` están en `hoy/domain/huecos.ts`. `movido` y `quitado` no se dibujan ni cuentan. "No lo hice" se guarda como `sin_cerrar` con `resultado.motivo = 'no_hecho'`. Cuenta, nombre y recordatorio de prueba pasaron a `/perfil`. Historial y Avisos no tienen botón en Hoy hasta la E35. "Dejar así" en un cruce vale mientras la pantalla esté abierta. Pendiente: medir RNF-05. **Sin probar en un Android.**

## E13 · Mover bloques y registro rápido [R1.2b]
- **Historias:** HU-HOY-10, 12.
- **Lee:** esas historias, la skill `animate-expo` si hace falta y el traspaso de E12.
- **Construye:** mantener presionado para arrastrar o cambiar la duración (Gesture Handler y Reanimated), "Pasar a otro día", `TarjetaDeshacer` y el botón + con sus 4 opciones (las que aún no existan quedan deshabilitadas con "Disponible pronto").
- **Salida:** mover un bloque en el teléfono a 60 fps; deshacer funciona.
- **Traspaso:** `LineaDeTiempo` recibe `mover` y solo mueve los bloques marcados `movible` (los `planeado`). `BloqueMovible` calcula en el hilo de la interfaz; React se entera en cada paso de 5 minutos. Se guarda con "Listo". `pasarAOtroDia` deja el original `movido` y crea otro; `quitarBloque` lo deja `quitado`; `devolverBloque` deshace los dos. `registrarHecho` crea un bloque `hecho` con origen `registro_rapido`: la E18 decide cómo cuenta. Para la E16: "Quitarlo de hoy" de un bloque de gimnasio debe abrir las opciones de falta (HU-HOY-10.3), y la sesión rápida, su herramienta. Quitar o pasar el bloque foco no limpia `dia.bloque_foco_id`. En Jest, Reanimated usa su `resolver` y sus simulaciones (`jest.config.js`, `preparar.js`). **Sin probar en un Android:** 60 fps y el arrastre dentro de la lista.

## E14 · Organiza tu día [R1.3]
- **Historias:** HU-HOY-01..06.
- **Lee:** esas historias, la decisión 3 de Hoy y el canvas "Hoy" (pasos de Organiza).
- **Construye:** recorrido de 4 pasos antes de las 12:00 y versión corta después; energía y sueño; revisar plan; sugerencias de huecos usando `ProveedorDeBloques.sugerir` (vacío hasta que existan secciones); foco; Comenzar mi día, que programa los avisos (E10).
- **Salida:** RNF-01 (Organiza ≤ 2 min); pruebas de la regla de mediodía.
- **Traspaso:** feature `organiza`; `/` redirige a `/organiza` si toca (`useOrganizaPendiente`). Para que una sección proponga: `sugerir` en su `registrarProveedor`, con `PRIORIDAD`. `useDiaEnMarcha` corre en el layout de las pestañas: fija las horas de `dia` y reprograma cuando cambia un bloque. `programarRecordatorios` recuerda en el teléfono lo programado: con eso cuenta los que ya sonaron y entrega a la bandeja lo que no sonó, la próxima vez que se reprograma. La E35 debe pedir esa entrega al abrir la bandeja. Tocar un recordatorio abre la herramienta del bloque. Marcos de recorrido: `Marco` y `Opcion` en `shared/ui`. En pruebas se simula `usar-ahora` con `useAhora` **y** `ahoraMismo`. Decisiones provisionales en la spec 014. **Sin probar en un Android.**

## E15 · Gimnasio: configuración [R1.4]
- **Historias:** HU-GYM-01..09, HU-AJU-07.
- **Lee:** esas historias, decisiones de Gimnasio y canvas "Gimnasio" (configuración, rutinas y ciclo).
- **Construye:** migraciones `ejercicio`, `rutina`, `rutina_ejercicio`, `ciclo`, `ciclo_dia`, `fase_gym`, `medida_cuerpo` y `config_gym` (RLS y dos usuarios) más el esquema local; acciones; pantallas; `ProveedorDeBloques` de gimnasio (sugerir según el ciclo). HU-GYM-09 se completa en E37.
- **Salida:** crear rutina y ciclo; Hoy muestra el bloque de gimnasio del día.
- **Traspaso:** feature `gimnasio`. El ciclo es una fila (`ciclo.pasos`); `ciclo_dia` guarda solo los días que la persona fijó y `recorrerCiclo` calcula el resto, así que **nada escribe días por su cuenta**. Para la E16: terminar la sesión fija el día con `estado: 'hecho'` (`fijarDia`); un `previsto` pasado con rutina es una falta sin decidir; correr el ciclo es fijar hoy con el `orden` faltado, y recuperar en un descanso es fijar hoy con `recupera`. `proveedorDeGimnasio` todavía abre `/bloque/[id]`: cambiar `rutaDeHerramienta` por la sesión y poner Empezar en `TarjetaCiclo`. `Sugerencia` acepta `inicio` (hora de costumbre). Para la E19: cambiar el paso 5 de `PantallaAsistente` y el `metas: false` de `useConfiguracion`. `borrarFila` (`shared/datos`) borra y lo sincroniza. Los pasos del primer uso dependen de las áreas (`pasosDe`). Área apagada o en pausa: el ciclo sigue corriendo; la E40 debe decidir cómo retomarlo. Decisiones provisionales en la spec 015. **Sin probar en un Android.**

## E16 · Sesión de gimnasio [R1.5]
- **Historias:** HU-GYM-10..18.
- **Lee:** esas historias y el canvas "Gimnasio" (sesión).
- **Construye:** `contracts/vectores-fuerza.json` rehecho (Epley con RIR, volumen, serie efectiva) y `gimnasio/domain/calculos.ts`; migraciones `sesion_gym` y `serie`; pantalla de sesión (serie en ≤ 5 s, RNF-01), descanso que cuenta hacia arriba, objetivo de la próxima vez, resumen, faltas y recuperación.
- **Salida:** registrar una sesión completa sin red en el teléfono; vectores en verde.
- **Traspaso:** `/gimnasio/sesion/[id]` (el id es el del bloque) muestra la sesión antes, durante o después según `bloque.estado`. Todo sale de `leerSesion`/`useSesion` y los números de `resumirSesion`. Terminar guarda `fin`, los récords (`aviso`, grupo `logros`), el día del ciclo y cierra el bloque con su resumen. Para la E17: una sesión con series cuyo bloque quede `sin_cerrar` se puede terminar después. Para la E18: `marcarSinSeries` y el registro rápido también dejan el bloque `hecho`. Para la E19: `serie.uno_rm_estimado` da el historial de 1RM, `esEfectiva` ya existe, y la constancia del ciclo sale de `ciclo_dia` (`faltado` con otro día `hecho` que lo `recupera` cuenta como hecho). `cerrarBloque` acepta el resumen de la sección; `registraEnSuHerramienta` manda el registro rápido a la herramienta; `alQuitar` deja que una sección se encargue de quitar su bloque. `restaurarFila` deshace `borrarFila`. Los recordatorios ya no cancelan el aviso del descanso. Decisiones provisionales en la spec 016. **Sin probar en un Android:** vibración, notificación fija y RNF-01.

## E17 · Cierre del día [R1.6]
- **Historias:** HU-HOY-13..15.
- **Lee:** esas historias, ADR 0020 y el canvas "Hoy" (resumen de noche).
- **Construye:** cierre con el último bloque o a la hora de cierre; resumen de noche "Descansa" con tarjeta de gimnasio (las demás áreas se suman en sus etapas); sin cerrar a medianoche; migración y escritura de `resumen_dia`.
- **Salida:** cierre automático probado con reloj simulado; `resumen_dia` se sincroniza.
- **Traspaso:** `useDiaEnMarcha` (`hoy/application/en-marcha.ts`) cierra el día a su hora, deja `sin_cerrar` lo de días pasados y mantiene `resumen_dia` de los últimos 28 días. `cerrarBloque(id, como, { resumen, detalle, minutos })`: `detalle` sale en la noche y `minutos` es el tiempo real; cada sección nueva los llena. Lo que la app guarda sola usa el cuarto parámetro de `guardarFila` para perder contra la persona. Para la E18: `resumen_dia` ya tiene `planeados`, `hechos`, `parciales` y lo mismo por área; el registro rápido no entra al plan (`delPlan`), los descansos del ciclo no son bloques y solo falta excluir las áreas en pausa. Decisiones provisionales en la spec 017. **Sin probar en un Android.**

## E18 · Constancia de 28 días [R1.7]
- **Lee:** ADR 0010, la fórmula de `datos.md` y la decisión A6 (pausa).
- **Construye:** `contracts/vectores-constancia.json` rehecho por bloques (parcial = 0,5; días sin plan y áreas en pausa no cuentan) y `historial/domain/constancia.ts`; la cifra visible en Hoy.
- **Salida:** vectores en verde y cifra correcta con datos de prueba.
- **Traspaso:** `calcularConstancia` (`historial/domain/constancia.ts`) recibe los resúmenes de `useResumenes(desde, hasta)` (de `hoy`), las pausas y el período. Hoy entra al cerrar el día. Para la E35: `periodoDeConstancia` y la misma cifra van arriba del mes. Para la E39: filtrando `areas` sale la de cada área. Para la E40: al construir la pausa hay que guardar los períodos pasados; hoy solo se sabe la pausa vigente. Decisiones provisionales en la spec 018. **Sin probar en un Android.**

## E19 · Metas y progreso de gimnasio [R1.8] · Cierre R1
- **Historias:** HU-GYM-19..27.
- **Lee:** esas historias y el canvas "Gimnasio" (metas y progreso).
- **Construye:** `meta_gym` y `medida_cuerpo`; metas de fuerza, constancia y físico; camino por niveles; gráficas de 1RM y volumen; series efectivas por grupo; entreno en el día; avisos útiles a la bandeja.
- **Salida (cierre R1):** Pablo planea, entrena y cierra un día real con la app.
- **Traspaso:** todo lo de metas y progreso sale de `useProgreso`/`leerProgreso` (`gimnasio/application/filas-progreso.ts`). `estadoDeAvance` (`shared/metas/estado.ts`) es el 90 / 70 para las metas de cualquier sección. `detalleDe` en `PantallaHoy` deja que una sección escriba en su bloque mientras no se cierra. Para la E31: `nivelesDeCadaDia` es la plantilla que la IA reemplaza. Para la E35: los avisos nuevos ya tienen `ruta` (`meta_lograda`, `meta_en_riesgo`, `ejercicio_estancado`, `volumen_bajo`); falta la bandeja, elegir cuáles suenan y decidir si el recordatorio de medidas, que hoy es una tarjeta, debe sonar. Para la E38: `meta_gym` guarda la meta y `medirMeta` su estado; falta escribir `estado_meta`. Decisiones provisionales en la spec 019. **Sin probar en un Android:** el cierre de R1 es esa prueba.

# R2 · Proyectos + Lectura

## E20 · Proyectos y OKR [R2.1a]
- **Historias:** HU-PRO-01..07.
- **Lee:** esas historias, decisiones de Proyectos y canvas "Proyectos".
- **Construye:** `contracts/vectores-okr.json` y el dominio; migraciones `proyecto`, `okr`, `resultado_clave`; límite de 3 activos; pausar y cerrar sin culpa; tipo Negocio o Personal; estado del OKR.
- **Traspaso:** —

## E21 · Hitos, tareas y Kanban [R2.1b]
- **Historias:** HU-PRO-08..11.
- **Construye:** `hito` y `tarea`; subtareas; tablero con límite de 3 En curso; llevar una tarea al calendario (crea el bloque).
- **Traspaso:** —

## E22 · Bloques de proyecto y bloqueos [R2.2a]
- **Historias:** HU-PRO-12..16, 22.
- **Construye:** `ProveedorDeBloques` de proyectos (sugerencia de huecos: tarea con estrella del proyecto atrasado); abrir y cerrar el bloque en 10 s; bloqueos con aviso a los 5 días; tarjeta de proyectos en el resumen de noche y en Historial.
- **Traspaso:** —

## E23 · Revisión semanal y trimestre [R2.2b]
- **Historias:** HU-PRO-17..21.
- **Construye:** `revision_proyecto`; scorecard automático; 3 prioridades; meta de horas semanal; pantalla de progreso; cierre de trimestre con el siguiente OKR.
- **Traspaso:** —

## E24 · Libros y sesiones de lectura [R2.3a]
- **Historias:** HU-LEC-01..10.
- **Lee:** esas historias, decisiones de Lectura y canvas "Lectura".
- **Construye:** `contracts/vectores-lectura.json` y el dominio (páginas necesarias por día); `libro`, `sesion_lectura`, `config_lectura`; máximo 2 en Leyendo; dejar sin culpa; bloque de lectura (proveedor y sugerencia); cierre con página final y resumen obligatorio.
- **Traspaso:** —

## E25 · Notas de lectura (adelanta `nota`) [R2.3b]
- **Historias:** HU-LEC-11..13.
- **Lee:** esas historias, decisiones N1–N3 y `datos.md` (Notas).
- **Construye:** migraciones **`nota` y `nota_enlace`** completas como las define `datos.md` (las usan Notas en R4), con campos de lectura; nota rápida con tipo y página; ver y buscar notas del libro. HU-LEC-14 queda para E29.
- **Traspaso:** —

## E26 · Ficha, Ideas para hoy y configuración [R2.4–R2.5] · Gate de 14 días
- **Historias:** HU-LEC-15..22, HU-AJU-08, 10.
- **Construye:** `ficha_libro`; Ideas para hoy en Organiza y ¿La aplicaste? en la noche; ajustar libros en Ideas; progreso de lectura; libro ligado a una habilidad (el campo; el enlace real llega en E27); lectura en la revisión, Hoy e Historial; pasos de Proyectos y Lectura en el primer uso.
- **Salida:** empieza el **Gate de 14 días** (uso real, no es una sesión): 12 de 14 días planeados y cerrados. El resultado se anota en `tareas.md` antes de E27.
- **Traspaso:** —

# R3 · Aprendizaje

## E27 · Habilidades, ruta y niveles [R3.1]
- **Historias:** HU-APR-01..08, HU-AJU-09.
- **Lee:** esas historias, decisiones de Aprendizaje y canvas "Aprendizaje".
- **Construye:** `habilidad`, `tema`, `tema_prerrequisito`, `recurso`, `evidencia`; límite de 3; meta (ruta, examen o entregable); ruta como grafo; subir de nivel solo con evidencia; tarea de proyecto como evidencia; paso del primer uso.
- **Traspaso:** —

## E28 · Bloques de estudio [R3.2]
- **Historias:** HU-APR-09..13.
- **Construye:** `ProveedorDeBloques` de aprendizaje (tema bajo la meta semanal); abrir el bloque con Feynman; cierre en 10 s; sin cerrar; sugerencias al organizar.
- **Traspaso:** —

## E29 · Tarjetas FSRS [R3.3]
- **Historias:** HU-APR-14..18, HU-LEC-14.
- **Construye:** `tarjeta`, `repaso`, `config_aprendizaje`; `ts-fsrs` con retención 0,90; repasar hoy con tope de 30 y 10 nuevas; atrasados; ajustar retención; editar, suspender y buscar; convertir una nota de lectura en tarjeta; "Repasos · N tarjetas" en Organiza y recordatorio de repasos.
- **Traspaso:** —

## E30 · Progreso de aprendizaje [R3.4]
- **Historias:** HU-APR-19..24.
- **Construye:** lista y progreso de habilidades; revisión semanal; cumplir o vencer la meta; aprendizaje en Hoy, Historial y Avisos; importar de Anki (`.apkg` o CSV).
- **Traspaso:** —

# R4 · IA, Notas, Historial y Avisos

## E31 · Edge Function `ia` (nueva)
- **Lee:** `docs/ia.md`, `docs/funciones.md`, skill `ia-openrouter` y `evals/README.md`.
- **Construye:** `supabase/functions/_shared/ia/` (cliente OpenRouter con 2–3 modelos de respaldo, Zod, `validar-cifras.ts`, tope en `uso_ia`, sin datos que identifiquen); `ia` con las 3 tareas (diagnóstico, enlaces y etiquetas, pregunta de tarjeta) y su plantilla; `evals/` corridos y `results.md`.
- **Salida:** `deno test` en verde; con una llave inválida la app sigue funcionando (RNF-09).
- **Traspaso:** —

## E32 · Captura de notas [R4.1a]
- **Historias:** HU-NOT-01..06, 08, 09.
- **Lee:** esas historias, decisiones N1–N8 y canvas "Notas".
- **Construye:** nota rápida desde cualquier pantalla (enlace automático N1), en un bloque, del día; voz (dictado del sistema) y foto (`foto_ruta`, Storage con RLS); Bandeja; `etiqueta` y `nota_etiqueta`; fijar y archivar.
- **Traspaso:** —

## E33 · Buscar y enlazar notas [R4.1b]
- **Historias:** HU-NOT-07, 10..13.
- **Construye:** sugerencias de IA (E31) con Aceptar y Dejar; búsqueda global; notas de un objeto; varios enlaces; enlaces entre notas.
- **Traspaso:** —

## E34 · Convertir notas y borrado seguro [R4.2]
- **Historias:** HU-NOT-14..20.
- **Construye:** nota a tarea, a tarjeta (pregunta sugerida por IA) y a bloque; ideas de la semana; "Notas de hoy" en la noche; notas en el Historial; Borradas por 30 días.
- **Traspaso:** —

## E35 · Historial y bandeja [R4.3–R4.4]
- **Historias:** HU-HOY-16..20.
- **Lee:** esas historias y canvas "Hoy" (historial, bandeja y ajustes de avisos).
- **Construye:** mes en verdes con filtro por área y constancia arriba; detalle del día con corrección; bandeja (Para actuar y Logros, deslizar para ver, borrado a los 30 días con `pg_cron`); ajustes de avisos que reprograman al instante.
- **Traspaso:** —

# R5 · Google Calendar, Metas, Ajustes y Claude

## E36 · Google Calendar: lectura [R5.1a]
- **Historias:** HU-HOY-21, 22, 24, HU-AJU-04.
- **Lee:** esas historias, ADR 0022 y `docs/integraciones.md`.
- **Construye:** `conexion_google` y `canal_google` (sin lectura del cliente), `evento_externo`; Edge Functions `google-calendar/conectar` y `sincronizar` (con `syncToken`); elegir calendarios; eventos en gris en Hoy, que cuentan como ocupado; "sin actualizar desde…"; aviso de permiso vencido; paso del primer uso.
- **Traspaso:** —

## E37 · Google Calendar: escritura y webhook [R5.1b]
- **Historias:** HU-HOY-23, HU-GYM-09.
- **Construye:** calendario "Life OS" con título y área; copia al crear, mover o borrar; `webhook`; `renovar` con `pg_cron`; aviso "se edita desde Life OS"; solo lo confirmado del gimnasio.
- **Traspaso:** —

## E38 · Panel de metas [R5.2]
- **Historias:** HU-MET-01..06.
- **Lee:** esas historias, decisiones M1–M4 y canvas "Metas".
- **Construye:** `contracts/vectores-metas.json` (90/70 y metas sin fecha por constancia); `estado_meta` escrito al cerrar; panel de solo lectura con filtros; sugerencia para una meta en riesgo; visión con hasta 3 propósitos (`proposito`) y enlace de metas.
- **Traspaso:** —

## E39 · Reportes [R5.3]
- **Historias:** HU-MET-07..16.
- **Construye:** `resumen_semana`; reporte del domingo a las 20:00 en la bandeja; diagnóstico de una línea (E31, plantilla sin IA); flechas contra la semana anterior; foco de la próxima semana; reporte del mes; constancia global; balance de horas; tendencias de varios meses; exportar en PDF o imagen; compartir eligiendo áreas.
- **Traspaso:** —

## E40 · Ajustes, datos, Claude y cierre del MVP [R5.4–R5.5]
- **Historias:** HU-AJU-11..22.
- **Lee:** esas historias, `docs/mcp.md` y ADR 0021.
- **Construye:** primer día armado; perfil, áreas, horario, avisos y Google, colores (10), unidades y tema; cuenta con hora del último respaldo; varios dispositivos; Edge Functions `exportar` (JSON y CSV) y `borrar-cuenta` (escribir BORRAR) y reiniciar datos. Claude fase 1: revisar `COMMENT ON`, vistas `v_*`, conector de Supabase de solo lectura e instrucciones del Proyecto de Claude.
- **Salida (cierre del MVP):** etiqueta `v1.0.0`, build de producción por `release.yml` a la pista interna de Play; las 8 secciones en uso. Si no cabe en una sesión, se parte en E40a (Ajustes y datos) y E40b (Claude y release).
- **Traspaso:** —

---

Después del MVP (no planeado aquí): Gate de 66 días, MCP fase 2, Universidad, Finanzas, Alimentación e iOS.
