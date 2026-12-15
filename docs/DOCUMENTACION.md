# Life OS: documentación del proyecto

Resumen de todo el proyecto en un solo lugar: qué es, con qué está hecho, qué existe hoy, dónde se despliega y qué falta. El detalle de cada tema vive en los demás archivos de `docs/` (índice al final).

- **Repositorio:** https://github.com/PaLuRoBu0809/life-os
- **App en producción:** https://life-os-bice-mu.vercel.app (Vercel, rama `main`).
- **Base de datos:** Supabase, proyecto `life-os` en São Paulo (`vbjsanjajovaixlhthhv`).
- **Estado al 2026-12-15:** R0 desplegado: se inicia sesión con Google en producción. Falta probar la PWA instalada en el teléfono. La visión personal ([`mi-vida.md`](mi-vida.md)) ya está en la especificación (ADR 0015–0020, HU-58..81). Siguiente: R1a (núcleo + gimnasio).

---

## 1. Qué es Life OS

Una app personal (PWA) para organizar la vida en un solo lugar:

- La pantalla **Hoy**: lo que toca hoy y cómo vas en el día y en la semana.
- **Hábitos medidos según su tipo**. El gimnasio se mide con series, reps y peso; el estudio, con temas y recuerdo libre; la lectura, con páginas; las finanzas, con dinero.
- **Check-ins** que registran qué se hizo, cómo te sentiste y qué aprendiste.
- La **constancia** como % de días cumplidos en 28 días, sin rachas que vuelven a cero.
- Una **IA** que interpreta tu progreso sin inventar números: el código calcula y la IA solo lee el resumen.

Se instala como app en el teléfono (Android/iOS) y en el PC desde el navegador, y se sincroniza entre ambos.

## 2. Stack

| Parte | Tecnología | Versión |
|---|---|---|
| Interfaz | React | 19.3 |
| Empaquetador | Vite | 8.4 |
| Lenguaje | TypeScript estricto | 7.0 |
| Estilos | Tailwind CSS (+ shadcn/ui configurado) | 4.3 |
| Rutas | React Router | 7.18 |
| Datos del servidor | TanStack Query | 5.108 |
| Estado local | Zustand | 5.1 |
| Formularios y validación | React Hook Form + Zod | 7.92 / 4.6 |
| Íconos | lucide-react | 1.88 |
| PWA (instalable, offline) | vite-plugin-pwa (injectManifest) + Workbox | 2.0 / 7.4 |
| Linter | oxlint | 1.94 |
| Pruebas | Vitest + Testing Library + jsdom | 5.1 |
| Backend | Supabase: PostgreSQL, Auth, Realtime, Edge Functions | supabase-js 2.120, CLI 3.5 |
| Hosting web | Vercel (planeado) | — |
| IA (planeado) | OpenRouter, solo modelos gratis `:free` | — |

Las decisiones y sus razones están en `docs/adr/`. Por ejemplo: PWA en lugar de app nativa (0001), stack frontend (0002), Supabase (0003) y Vercel (0008).

## 3. Arquitectura

```
web/src/
  app/                 rutas, disposición (menú), cliente de consultas
  features/<feature>/
    domain/            cálculos puros (sin React ni red), con pruebas
    application/       hooks y casos de uso
    infrastructure/    llamadas a Supabase
    presentation/      pantallas y componentes
  shared/              cliente de Supabase, tipos generados, utilidades de UI
  sw.ts                service worker (precaché)
supabase/
  migrations/          esquema versionado (SQL)
  functions/           Edge Functions (planeado: recordatorios, IA, exportación)
```

Reglas clave:
- **Cada tabla tiene RLS:** cada usuario solo ve sus datos (`auth.uid()`).
- **Los números los calcula el código** en `domain/`, con vectores de prueba en `contracts/`.
- **Los secretos viven solo en el servidor** (Edge Functions). El navegador solo conoce la URL y la llave pública.

Más detalle: `docs/arquitectura.md`, `docs/datos.md`.

## 4. Pantallas hechas

| Pantalla | Ruta | Qué hace |
|---|---|---|
| **Portada** | (sin sesión) | Iniciar sesión con **Google** o con **enlace mágico** por correo. Muestra errores claros (enlace vencido, sin conexión, demasiados intentos). |
| **Compuerta de sesión** | — | Si no hay sesión, muestra la Portada; si la hay, la app. |
| **Hoy** | `/` | Saludo "Hola, <nombre>" y el título "Lo que toca hoy". Por ahora es un marcador: los KPIs, la agenda y la alerta llegan en R1.10. |
| **Cuenta** | `/cuenta` | Datos del perfil, **cerrar sesión** (limpia la caché local) y la **guía para instalar en iPhone** (Compartir → Agregar a inicio). |

Diseño: tipografías Inter y Outfit, paleta verde oscuro (`#0F3B2E`) sobre fondo claro (`#F4F8F5`), pensado primero para el celular. Más detalle en `docs/diseno.md`.

## 5. Módulos y datos hechos

**En la web**
- `features/cuenta`: autenticación, perfil, cerrar sesión, detección de iOS para la guía de instalación y nombre guardado.
- `features/hoy`: la pantalla Hoy, por ahora mínima.
- PWA: manifiesto, íconos (64, 192, 512 y maskable), service worker con precaché.

**En la base de datos** (`supabase/migrations/20261209152412_crear_perfil.sql`)
- Tabla `perfil` con estos campos: nombre visible, zona horaria, límite de notificaciones (4 por defecto), horas de silencio (22:00–07:00) y hasta 5 KPIs elegidos.
- RLS: el usuario solo lee y actualiza su fila. No puede crearla ni borrarla.
- Un trigger crea el perfil al registrarse, con el nombre de Google o del correo.
- Realtime: los cambios del perfil llegan a los otros dispositivos.

**Pruebas**
- 28 pruebas unitarias: dominio, Portada, Cuenta, guía de iOS y App.
- 10 pruebas de integración contra Supabase local: RLS con dos usuarios (uno no ve los datos del otro), trigger y Realtime en menos de 5 s.

## 6. Despliegue

| Qué | Dónde | Estado |
|---|---|---|
| Web (PWA) | **Vercel**, con `web/` como carpeta raíz y vistas previas por PR: https://life-os-bice-mu.vercel.app | ✅ |
| Base de datos, Auth, Realtime | **Supabase**, proyecto `life-os`, región São Paulo, migración `perfil` aplicada | ✅ |
| Inicio con Google | Cliente OAuth en Google Cloud (modo prueba: solo los usuarios de prueba pueden entrar) | ✅ |
| Local | `supabase start` (puertos 5543x) + `npm run dev` | ✅ Funciona |

Pasos para desplegar:
1. Crear el proyecto en Supabase y aplicar las migraciones (`supabase db push`).
2. Crear las credenciales de Google y activar el proveedor en Supabase Auth.
3. Crear el proyecto en Vercel con raíz `web/` y las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Registrar la URL de Vercel como URL de retorno en Supabase Auth.

### Cómo correrlo en local

```bash
cd web
npm ci
npm run db:start          # Supabase local (requiere Docker)
npm run dev               # http://localhost:5173
npm run lint && npm run typecheck && npm test
npm run test:integracion  # requiere Supabase local
```

## 7. Calidad automática

- **CI (GitHub Actions)**, en cada push y PR:
  - `higiene`: sin secretos ni `node_modules`, más las reglas del proyecto.
  - `web`: lint, tipos, pruebas con cobertura y build, y comprueba que no haya secretos en el bundle.
  - `datos`: levanta Supabase, aplica las migraciones y corre las pruebas de integración.
  - `funciones`: revisa los tipos de las Edge Functions.
- **Hooks de Claude Code**:
  - Al terminar un cambio corre lint, tipos y pruebas.
  - Antes de un commit valida Conventional Commits, que no haya secretos y que no se escriba en `main`.

## 8. Lo planeado (roadmap)

Orden decidido el 2026-12-14 según [`mi-vida.md`](mi-vida.md) (ADR 0015). Detalle en `docs/tareas.md`.

| Release | Contenido | Estado |
|---|---|---|
| **R0 · Fundaciones** | Repo, web, PWA, Supabase, Auth, RLS, Realtime, Vercel | 🟡 Desplegado; falta la prueba en el teléfono |
| **R1a · Núcleo + Gimnasio** | Áreas → Metas → Hábitos → Check-ins; check-in en 3 niveles; tipo Personalizado; **Fuerza con plan escrito** (real vs. plan, doble progresión, descanso); constancia de 28 días; pantalla Hoy | 🔜 Siguiente. Specs `002-nucleo-datos` y `005-fuerza` listas |
| **R1b · Lectura, mindset y notas** | Lectura con idea clave y "cómo lo aplico"; mindset en < 1 min; **notas transversales** con búsqueda; recordatorios push | 🔜 |
| **R1c · Proyectos, habilidades y metas** | Proyecto: check-in de construcción, **OKR trimestral**, **Scorecard semanal**; Habilidad: **grafo de conocimientos**, retención con FSRS, % dentro del roadmap; **metas por niveles** con avance automático; revisión semanal | 🔜 |
| **R2 · Calendario, cuerpo y datos** | Plantilla semanal + **Google Calendar**; nutrición en modo ligero y cardio; récords y peso; **Exportar mi semana** y **conector MCP para Claude** | 🔜 |
| **R3 · IA en la app y offline** | OpenRouter gratis en lote nocturno (intérprete → analista → revisor); registro por voz; Coach; cola offline; exportación completa | 🔜 |
| **Aplazado** | Universidad (Estudio), Finanzas, validación de clientes (Mom Test), Dejar un hábito | ⏸️ |

## 9. Visión personal (aceptada el 2026-12-14)

Life OS es una **herramienta personal** de Isaac y Pablo, no un producto para vender (ADR 0015). Un "Notion con esteroides": al abrirla muestra cómo van, registrar es rápido y todo se conecta. El documento completo con el porqué, ejemplos de registro y la investigación que lo respalda es [`mi-vida.md`](mi-vida.md).

| Módulo | Prioridad | Qué registra | Qué muestra | Dónde quedó |
|---|---|---|---|---|
| **Gimnasio** | 🔴 R1a | Series con peso, reps y descanso; **plan de la próxima sesión** escrito por la persona; nota rápida | Anterior + plan de hoy + propuesta; real vs. plan; 1RM, volumen, récords | RF-FUE (HU-58..60) |
| **Lectura y mindset** | 🔴 R1b | Idea clave sin mirar, "cómo lo aplico", citas; ánimo, energía, enfoque, lección | Ritmo de lectura, ideas por capítulo, estado en el tiempo | RF-LEC (HU-69, 70) |
| **Notas** | 🔴 R1b | Nota con título, idea, cuerpo, etiquetas, enlazada a cualquier cosa | Búsqueda global | RF-NOT · ADR 0018 |
| **Proyectos** | 🔴 R1c | Check-in de construcción (avance, bloqueos, siguiente paso, horas profundas) | OKR trimestral, Scorecard de 13 semanas, "¿falla la disciplina o la estrategia?" | RF-PRO (HU-62..64) |
| **Habilidades** | 🔴 R1c | Qué aprendí, fuente, minutos, dificultad; conexiones del grafo | Grafo coloreado por retención (FSRS), % del tiempo dentro del roadmap | RF-HBL · ADR 0020 |
| **Metas por niveles** | 🔴 R1c | Metas diarias → semestrales enlazadas | Avance calculado desde los check-ins, sin checklist | RF-MET · ADR 0017 |
| **Calendario** | R2 | Plantilla semanal por franjas y ajustes del día | Eventos en Google Calendar; planeado vs. hecho | RF-CAL · ADR 0016 |
| **Alimentación ligera** | R2 | Peso, porción menos/normal/más, cardio, fase | Promedio semanal y sugerencia por tendencia | RF-NUT (HU-61) |
| **Agente IA** | R2 · R3 | — | Capa 1: OpenRouter gratis en la app. Capa 2: **Claude con tus datos por MCP** de solo lectura | RF-IA (HU-80, 81) · ADR 0019 |
| Universidad, Finanzas | ⏸️ | — | — | Aplazados (ADR 0015) |

**Criterios de éxito:** usar la app ≥ 25 de 30 días; check-in estándar < 60 s en el celular; revisión del domingo ≤ 15 min; poder responder con datos **¿estoy más fuerte?, ¿mis proyectos avanzan?, ¿retengo lo que aprendo?**

## 10. Índice de la documentación

| Archivo | Qué contiene |
|---|---|
| `CLAUDE.md` | Instrucciones para Claude Code: alcance, stack, reglas, convenciones |
| `docs/README.md` | Cómo se trabaja con SDD y la verificación automática |
| `docs/constitucion.md` | Principios no negociables |
| `docs/mi-vida.md` | Visión personal: cómo se usa la app día a día y por qué |
| `docs/producto.md` | Visión del producto |
| `docs/requisitos/` | Historias de usuario con criterios Dado/Cuando/Entonces, por área (Cuenta, Hoy, Hábitos, Fuerza, Lectura y mindset, Notas, Proyecto, Habilidades, Metas, Calendario, Nutrición, IA…) |
| `docs/rnf.md` | Requisitos no funcionales (rendimiento, privacidad, fricción) |
| `docs/adr/` | 20 decisiones de arquitectura con sus razones |
| `docs/arquitectura.md` | Capas, carpetas y flujos |
| `docs/datos.md` | Modelo de datos y tablas |
| `docs/funciones.md` | Edge Functions planeadas |
| `docs/tipos-de-seguimiento.md` | Los tipos de seguimiento, su contrato y en qué release entra cada uno |
| `docs/ia.md` | Diseño de la IA y sus reglas |
| `docs/diseno.md` | Sistema visual |
| `docs/tareas.md` | Plan de construcción y bitácora |
| `docs/preguntas-abiertas.md` | Decisiones pendientes del equipo |
| `docs/glosario.md` | Términos del proyecto |
| `specs/` | Una carpeta por funcionalidad (spec, plan, tareas) |
| `contracts/` | Vectores de prueba de los cálculos |
| `evals/` | Evaluación de los prompts de IA |
