# Requisitos no funcionales

Organizados por las características de ISO/IEC 25010. Cada uno es medible y dice cómo se verifica.

**Estados:** ✅ se cumple y se verifica · ⚠️ no medido aún · ❌ no se cumple · 🔜 release futuro. Revisado el 2026-12-26 para la app móvil (ADR 0015).

## Usabilidad y accesibilidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-01 | Registrar una serie ≤ 5 s; cerrar un bloque ≤ 15 s; Organiza tu día completo ≤ 2 min | Prueba cronometrada en el teléfono | ⚠️ |
| RNF-02 | Pantallas de 360 dp de ancho en adelante; objetivos táctiles ≥ 44 × 44 dp | Revisión en un Android de gama media y en el emulador | ⚠️ |
| RNF-03 | Interfaz en español; MVP en tema claro con tokens listos para oscuro | Revisión visual | ⚠️ |
| RNF-04 | Contraste ≥ 4,5:1, `accessibilityLabel` en controles de solo ícono, texto escalable hasta 130 % sin cortes | Revisión con TalkBack y con el tamaño de fuente del sistema al máximo | ⚠️ |

## Eficiencia de desempeño

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-05 | Hoy se pinta en ≤ 1 s desde SQLite en arranque en caliente; ≤ 2,5 s en frío | Medición con el perfilador de React Native | ⚠️ |
| RNF-06 | Toda escritura se ve al instante (SQLite); la sincronización sube en ≤ 10 s con red | Medición en la prueba de concepto (R0.6) | ⚠️ |

## Fiabilidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-07 | Los recordatorios suenan en ±2 min de la hora programada en ≥ 95 % de los casos; nunca más de 5 al día ni entre 22 y 06 | Registro local durante 30 días + `contracts/vectores-avisos.json` | 🔜 |
| RNF-08 | Sin pérdidas ni duplicados al registrar sin conexión; conflictos resueltos por el más reciente con aviso | Prueba en modo avión con dos teléfonos (ADR 0017) | ⚠️ |
| RNF-09 | La app funciona completa sin IA; las funciones de IA se ocultan o avisan si fallan | Prueba con `OPENROUTER_API_KEY` inválida | 🔜 |

## Seguridad y privacidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-10 | RLS activo en todas las tablas, con políticas por `auth.uid()` | Hook/CI (regla de migraciones) + prueba con dos usuarios por tabla | ⚠️ |
| RNF-11 | Las llaves de OpenRouter, Google y `service_role` nunca llegan a la app | Regla de secretos + `grep` en el bundle de EAS | ⚠️ |
| RNF-12 | Todo el tráfico por HTTPS; sesión en `expo-secure-store` | Configuración de Supabase + revisión de código | ⚠️ |
| RNF-13 | Comida, peso, sueño y ánimo se tratan como datos de salud: exportables y borrables por el usuario | Prueba de exportar y borrar | 🔜 |
| RNF-14 | A la IA no van nombre, correo ni `user_id`; en OpenRouter están desactivados los endpoints gratuitos que entrenan o publican prompts | Revisión del payload en pruebas + captura de la configuración de privacidad | 🔜 |

## IA

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-15 | Uso diario por debajo de `LIFEOS_IA_TOPE_DIARIO` (por debajo del límite de OpenRouter), con cola y 2–3 modelos de respaldo | Contador diario en `uso_ia` | 🔜 |
| RNF-16 | Todo número en un texto de IA existe en el resumen calculado; el revisor bloquea lo que no cumpla | Prueba automática del validador + evals | 🔜 |
| RNF-17 | Contexto por llamada ≤ 1.500 tokens de entrada | Registro de tokens por llamada | 🔜 |
| RNF-18 | (Después del MVP) Toda pregunta generada desde material cita una frase que existe en él | Validador + evals | 🔜 |

## Mantenibilidad y portabilidad

| ID | Requisito | Cómo se verifica | Estado |
|---|---|---|---|
| RNF-19 | TypeScript estricto, sin `any`; capas por feature; migraciones versionadas | `tsc --noEmit` + reglas de calidad + SonarQube Cloud | ⚠️ |
| RNF-20 | Una sección nueva implementa `ProveedorDeBloques` sin cambiar Hoy | Revisión de PR (ADR 0019) | ⚠️ |
| RNF-21 | Cobertura ≥ 80 % en código nuevo de `domain/` y `application/` | Quality gate de SonarQube Cloud | ⚠️ |
| RNF-22 | Exportación completa en JSON y CSV en cualquier momento | Prueba de exportación | 🔜 |
| RNF-23 | Android 10 o superior; iOS después del MVP | Pruebas manuales por release | ⚠️ |
| RNF-24 | Cada PR publica una vista previa con EAS Update; las etiquetas `v*` generan el AAB y lo suben a la pista interna | Workflows `eas-preview` y `release` | ⚠️ |
| RNF-25 | Costo: planes gratuitos para 2 usuarios (Supabase, EAS, SonarQube Cloud); gastos únicos: cuenta de Google Play y, si se usa, 10 USD de créditos de OpenRouter | Paneles de cada servicio | ⚠️ |
