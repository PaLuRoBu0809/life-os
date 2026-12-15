# Life OS: documentación del proyecto

Resumen de todo el proyecto en un solo lugar: qué es, con qué está hecho, qué existe hoy, dónde se despliega y qué falta. El detalle de cada tema vive en los demás archivos de `docs/` (índice al final).

- **Repositorio:** https://github.com/PaLuRoBu0809/life-os
- **Rama con el código construido:** `dev/fundaciones`. `main` todavía solo tiene el kit de documentos.
- **Estado al 2026-12-14:** release R0 (Fundaciones) casi completo. Faltan el despliegue en la nube y la prueba en el teléfono.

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
| Web (PWA) | **Vercel**, con `web/` como carpeta raíz y vistas previas por PR | ⬜ Pendiente (R0.8) |
| Base de datos, Auth, Realtime | **Supabase**, región São Paulo | ⬜ Pendiente: falta crear el proyecto en la nube |
| Inicio con Google | Credenciales OAuth en Google Cloud, configuradas en Supabase Auth | ⬜ Pendiente |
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

| Release | Contenido | Estado |
|---|---|---|
| **R0 · Fundaciones** | Repo, web, PWA, Supabase, Auth, RLS, Realtime, Vercel | 🟡 Todo hecho salvo el despliegue (R0.8) y la prueba en el teléfono |
| **R1 · Núcleo diario** | Áreas → Objetivos → Hábitos → Check-ins. Check-in en 3 niveles. Tipos Personalizado, **Fuerza** (1RM, volumen), **Estudio** (temas, recuerdo libre) y **Lectura**. Constancia de 28 días. Pantalla Hoy con KPIs. Recordatorios push | 🔜 |
| **R2 · Más tipos** | Cardio, Nutrición, **Proyecto**, **Habilidad**, Bienestar, Dejar un hábito, **Finanzas**. Packs de inicio. "No lo hice" con motivo. Repaso con FSRS. Revisión semanal. Récords. Predicción de nota | 🔜 |
| **R3 · IA y offline** | IA con OpenRouter gratis en lote nocturno (intérprete → analista → revisor). Registro por voz. Preguntas desde tu material. Foto del plato. Coach. Cola offline. Exportación | 🔜 |

Detalle: `docs/tareas.md`, `docs/requisitos/`, `docs/tipos-de-seguimiento.md`, `docs/ia.md`.

## 9. Nueva dirección propuesta (en discusión)

> Pablo propuso el 2026-12-14 enfocar Life OS como **herramienta 100 % personal**: un "Notion con esteroides" hecho a su medida. Quedaría fuera lo pensado para vender (comercialización, gates de 66 días, varios usuarios). No es una decisión cerrada: falta hablarlo con Isaac y registrarlo en un ADR.

Módulos que describe, y cómo encajan con lo que ya está planeado:

| Módulo | Qué registra | Qué muestra | Ya planeado como |
|---|---|---|---|
| **Gimnasio** | Ejercicios, series, reps, peso, peso corporal | Progreso por ejercicio, récords, volumen | Tipo Fuerza (R1.6) + récords y peso (R2.6) |
| **Proyectos personales** (Swiby, Super RP, agentes de IA…) | Avances, horas, próximos pasos, bloqueos | Qué avanza y qué está estancado | Tipo Proyecto (R2.1) |
| **Universidad** | Materias, tareas, laboratorios, entregas, notas | Qué vence, % cumplido, nota necesaria | Tipo Estudio (R1.7) + predicción de nota (R2.6) |
| **Habilidades y roadmap** (Python, Java, agentes IA, React…) | Lo aprendido cada día, nivel por habilidad | Avance frente a la meta, qué quedó pendiente | Tipo Habilidad (R2.1). El roadmap por habilidad es nuevo |
| **Lectura y mindset** | Libros, páginas, ideas clave, estado emocional | Ritmo de lectura, notas, ánimo en el tiempo | Tipos Lectura (R1.8) y Bienestar (R2.1) |
| **Finanzas y patrimonio** | Ingresos, gastos, presupuesto, inversiones | Presupuesto vs real, ahorro, patrimonio, fuentes de ingreso | Tipo Finanzas (R2.1). Patrimonio e inversiones son nuevos |
| **Notas** | Notas enlazadas a cualquier módulo | Todo buscable | Nuevo (hoy solo hay reflexión en el check-in) |
| **Hoy** | — | Tablero del día y avance por área | Pantalla Hoy (R1.10) |
| **Agente IA personal** | — | Recomendaciones con tus datos reales | IA (R3). Alternativa: conectar los datos a Claude en vez de construir la IA dentro de la app |

Siguientes pasos de esta dirección:
1. Escribir un documento corto, `mi-vida.md`, con las metas reales de cada área, un ejemplo de registro por módulo y la semana típica.
2. Elegir el módulo que más falta hace hoy y construirlo primero.
3. Decidir cuánto del proceso SDD (ADRs, hooks, gates) se mantiene para un proyecto personal.

## 10. Índice de la documentación

| Archivo | Qué contiene |
|---|---|
| `CLAUDE.md` | Instrucciones para Claude Code: alcance, stack, reglas, convenciones |
| `docs/README.md` | Cómo se trabaja con SDD y la verificación automática |
| `docs/constitucion.md` | Principios no negociables |
| `docs/producto.md` | Visión del producto |
| `docs/requisitos/` | Historias de usuario con criterios Dado/Cuando/Entonces, por área (Cuenta, Hoy, Hábitos, Fuerza, Estudio, Lectura, Nutrición, Proyecto, IA…) |
| `docs/rnf.md` | Requisitos no funcionales (rendimiento, privacidad, fricción) |
| `docs/adr/` | 14 decisiones de arquitectura con sus razones |
| `docs/arquitectura.md` | Capas, carpetas y flujos |
| `docs/datos.md` | Modelo de datos y tablas |
| `docs/funciones.md` | Edge Functions planeadas |
| `docs/tipos-de-seguimiento.md` | Los 11 tipos de seguimiento y su contrato |
| `docs/ia.md` | Diseño de la IA y sus reglas |
| `docs/diseno.md` | Sistema visual |
| `docs/tareas.md` | Plan de construcción y bitácora |
| `docs/preguntas-abiertas.md` | Decisiones pendientes del equipo |
| `docs/glosario.md` | Términos del proyecto |
| `specs/` | Una carpeta por funcionalidad (spec, plan, tareas) |
| `contracts/` | Vectores de prueba de los cálculos |
| `evals/` | Evaluación de los prompts de IA |
