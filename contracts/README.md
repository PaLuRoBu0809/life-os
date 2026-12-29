# Contratos: vectores de prueba

Casos de entrada y salida esperada de los cálculos de dominio. Las pruebas de Jest de cada `app/src/features/*/domain/` los leen y deben pasar todos; las Edge Functions que repiten un cálculo usan los mismos vectores.

| Archivo | Cálculos | Usado por | Estado |
|---|---|---|---|
| `vectores-fuerza.json` | Volumen, 1RM estimado, serie efectiva | `app/src/features/gimnasio/domain` | ✅ E16 |
| `vectores-dia.json` | Números de un día: planeados, hechos, tiempo y % del plan | `app/src/features/hoy/domain` | ✅ E17 |
| `vectores-fisico.json` | % de grasa (método de la Marina de EE. UU.) | `app/src/features/gimnasio/domain` | ✅ E15 |
| `vectores-constancia.json` | % de bloques cumplidos en 28 días (parcial = 0,5; días sin plan y áreas en pausa no cuentan) | `app/src/features/historial/domain` | ✅ E18 |
| `vectores-avisos.json` | Límite de 5 al día y silencio 22–06; lo demás a la bandeja | `app/src/features/avisos/domain` | ✅ E10 |
| `vectores-okr.json` | % del OKR = promedio simple de sus KR | `app/src/features/proyectos/domain` | ⬜ R2.1 |
| `vectores-lectura.json` | Páginas leídas, ritmo, páginas necesarias por día | `app/src/features/lectura/domain` | ⬜ R2.3 |
| `vectores-volumen.json` | Series efectivas por músculo y cuáles van bajos | `app/src/features/gimnasio/domain` | ✅ E19 |
| `vectores-metas.json` | Camino, ritmo y estado de una meta con fecha (90 / 70). Faltan las metas sin fecha (E38) | `app/src/features/gimnasio/domain` | ✅ E19 |
| `vectores-estudio.json` | Nota necesaria, % de aciertos (versión anterior) | — | Histórico |
| `vectores-kpis.json` | Tendencia y barra de KPIs (versión anterior) | — | Histórico |
| `historico/` | Vectores de la R1 de la PWA (alertas, bienestar, habilidades, lectura, metas, notas, proyecto, repaso…) | — | Solo referencia (ADR 0026); los nuevos con el mismo nombre se generan de cero |

Reglas:
- Un cambio de fórmula cambia primero el vector (y el requisito o ADR que la define), luego el código.
- Los vectores se generan o verifican con código, nunca a mano.
- Redondeo: 1 decimal en kg y porcentajes de comparativa; entero en KPIs y aciertos; 2 decimales en notas.

Ejemplo de uso en Jest:

```ts
import vectores from '../../../../../contracts/vectores-fuerza.json';  // desde app/src/features/gimnasio/domain
import { mejorUnoRm } from './calculos';

it.each(vectores.casos)('$nombre', ({ series, esperado }) =>
  expect(mejorUnoRm(series)).toEqual(esperado.mejor),
);
```
