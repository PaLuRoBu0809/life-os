# Requisitos no funcionales

Organizados por las características de ISO/IEC 25010. Cada uno es medible y dice cómo se verifica.

**Estados:** ✅ se cumple y se verifica · ⚠️ no medido aún · ❌ no se cumple · 🔜 release futuro. Revisado el 2026-12-04.

## Usabilidad y accesibilidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-01 | Marcar un hábito: 1 toque. Check-in rápido ≤ 10 s; estándar ≤ 60 s | Prueba cronometrada en el teléfono con 3 hábitos reales | ⚠️ |
| RNF-02 | Diseño primero para móvil (360 px) y adaptable a escritorio; objetivos táctiles ≥ 44 × 44 px | Revisión en DevTools y en el teléfono | ⚠️ |
| RNF-03 | Interfaz en español, modo claro y oscuro según el sistema | Revisión visual | ⚠️ |
| RNF-04 | WCAG 2.1 AA (contraste 4,5:1, foco visible, etiquetas en controles) | Lighthouse Accesibilidad ≥ 90 + revisión con teclado | ⚠️ |

## Eficiencia de desempeño

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-05 | Hoy se pinta en ≤ 1 s desde caché; primera carga LCP ≤ 2,5 s en 4G | Lighthouse Rendimiento ≥ 90 (móvil) | ⚠️ |
| RNF-06 | Actualización optimista: el registro se ve al instante; el servidor confirma en ≤ 1 s (p95) | Medición en consola y logs de Supabase | ⚠️ |

## Fiabilidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-07 | Las notificaciones llegan en ±2 min de la hora programada en ≥ 95 % de los casos | Tabla `envio_notificacion` durante 30 días | 🔜 |
| RNF-08 | Sin pérdidas ni duplicados al registrar sin conexión | Prueba en modo avión + prueba de la cola con reenvíos | 🔜 |
| RNF-09 | La app funciona completa sin IA; las funciones de IA se ocultan o avisan si fallan | Prueba con `OPENROUTER_API_KEY` inválida | 🔜 |

## Seguridad y privacidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-10 | RLS activo en todas las tablas, con políticas por `auth.uid()` | Hook/CI (regla de migraciones) + prueba con dos usuarios por tabla | ⚠️ |
| RNF-11 | Las llaves de OpenRouter, `service_role` y VAPID privada nunca llegan al navegador | Revisión del bundle (`grep` en `dist/`) + regla de secretos | ⚠️ |
| RNF-12 | Todo el tráfico por HTTPS | Configuración de Vercel y Supabase | ⚠️ |
| RNF-13 | Comida, peso, sueño y ánimo se tratan como datos de salud: exportables y borrables por el usuario | Prueba de exportar y borrar | 🔜 |
| RNF-14 | A la IA no van nombre, correo ni `user_id`; en OpenRouter están desactivados los endpoints gratuitos que entrenan o publican prompts | Revisión del payload en pruebas + captura de la configuración de privacidad | 🔜 |

## IA

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-15 | Uso diario por debajo de `LIFEOS_IA_TOPE_DIARIO` (por debajo del límite de OpenRouter), con cola y 2–3 modelos de respaldo | Contador diario en `uso_ia` | 🔜 |
| RNF-16 | Todo número en un texto de IA existe en el resumen calculado; el revisor bloquea lo que no cumpla | Prueba automática del validador + evals | 🔜 |
| RNF-17 | Contexto por llamada ≤ 1.500 tokens de entrada | Registro de tokens por llamada | 🔜 |
| RNF-18 | Toda pregunta de estudio generada cita una frase que existe en el material | Validador + evals de estudio | 🔜 |

## Mantenibilidad y portabilidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-19 | TypeScript estricto, sin `any`; un módulo por tipo de seguimiento; migraciones versionadas | `tsc --noEmit` + revisión de PR | ⚠️ |
| RNF-20 | Agregar un tipo de seguimiento no cambia el esquema de la base de datos | Revisión del ADR 0011 al agregar un tipo | ⚠️ |
| RNF-21 | Pruebas unitarias de los cálculos de dominio con cobertura ≥ 80 % en `features/*/domain` | Reporte de Vitest | ⚠️ |
| RNF-22 | Exportación completa en JSON y CSV en cualquier momento | Prueba de exportación | 🔜 |
| RNF-23 | Chrome Android (últimas 2), Safari iOS 16.4+ instalada en inicio, Chrome y Edge de escritorio | Pruebas manuales por release | ⚠️ |
| RNF-24 | `main` despliega a producción; cada PR genera una vista previa | Vercel | ⚠️ |
| RNF-25 | Costo: planes gratuitos para 2 usuarios; único gasto recomendado: 10 USD de créditos de OpenRouter, una vez | Paneles de Vercel, Supabase y OpenRouter | ⚠️ |
