# Contratos: vectores de prueba

Casos de entrada y salida esperada de los cálculos de dominio. Las pruebas de Vitest de cada `features/*/domain/` los leen y deben pasar todos; las Edge Functions que repiten un cálculo usan los mismos vectores.

| Archivo | Cálculos | Usado por |
|---|---|---|
| `vectores-fuerza.json` | Volumen, 1RM estimado (Epley), sugerencia por RIR (apoyo, HU-21), comparativa con la sesión anterior | `features/tipos/fuerza/domain` |
| `vectores-plan-fuerza.json` | Real vs. plan por serie, % de series que cumplen, propuesta del siguiente plan (doble progresión; HU-58, 59) | `features/tipos/fuerza/domain` |
| `vectores-constancia.json` | % de días cumplidos en 28 días, dos fallos seguidos | `features/progreso/domain` |
| `vectores-estudio.json` | Nota necesaria, % de aciertos | `features/tipos/estudio/domain` |
| `vectores-personalizado.json` | Valor del periodo de una métrica y % de cumplimiento por dirección (HU-15, P-10) | `features/tipos/personalizado/domain` |
| `vectores-lectura.json` | % leído, validación de la página final, libros estancados 14 días (HU-30, 31) | `features/tipos/lectura/domain` |
| `vectores-bienestar.json` | Promedio de 7 días y relación energía–rendimiento (Pearson, mínimo 8 pares; HU-70, P-30) | `features/tipos/bienestar/domain` |
| `vectores-notas.json` | Título por defecto de una nota y resaltado de la búsqueda sin tildes (HU-73, 74) | `features/notas/domain` |
| `vectores-recordatorios.json` | Qué recordatorios salen en un minuto: ventana de 2 min en hora local, silencio y límite diario (HU-09, 10) | `supabase/functions/_shared/recordatorios` (probado desde `features/recordatorios/domain`) |
| `vectores-kpis.json` | Tendencia según dirección, progreso de la barra | `features/hoy/domain` |
| `vectores-alertas.json` | Alerta de mayor prioridad del día; desempate por registro más reciente (P-12) | `features/hoy/domain` |
| `vectores-proyecto.json` | % de resultado clave y de OKR, trimestre, valor y color semanal de un indicador (HU-63, 64) | `features/tipos/proyecto/domain` |
| `vectores-habilidades.json` | Retención de 28 días y su color, % dentro del roadmap, conexiones válidas y niveles del grafo (HU-66, 67, 68) | `features/tipos/habilidad/domain` |
| `vectores-repaso.json` | Acierto por calificación, "Atrasado", 1 a 3 preguntas por vez y retención por habilidad (HU-56, 27, 67, 75) | `features/repaso/domain` |
| `vectores-metas.json` | Periodo por horizonte, avance de metas (conteo, promedio de hijas, cerradas), cierre y semana de la revisión (HU-71, 72, 40) | `features/metas/domain` |

Reglas:
- Un cambio de fórmula cambia primero el vector (y el requisito o ADR que la define), luego el código.
- Los vectores se generan o verifican con código, nunca a mano.
- Redondeo: 1 decimal en kg y porcentajes de comparativa; entero en KPIs y aciertos; 2 decimales en notas.

Ejemplo de uso en Vitest:

```ts
import vectores from '../../../../../contracts/vectores-fuerza.json';
import { calcularSerieDeEjercicio } from './calculos';

describe.each(vectores.casos)('$nombre', ({ series, esperado }) => {
  it('calcula volumen, 1RM y sugerencia', () => {
    expect(calcularSerieDeEjercicio(series)).toEqual(esperado);
  });
});
```
