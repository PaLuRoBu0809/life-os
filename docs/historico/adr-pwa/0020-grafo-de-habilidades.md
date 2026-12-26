# ADR 0020 — Grafo de habilidades con retención por FSRS

- **Estado:** aceptada
- **Fecha:** 2026-12-14
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

[`mi-vida.md`](../mi-vida.md) §5 pide un **mapa propio de conocimientos** (Python → NumPy → PyTorch → Machine Learning) donde la persona crea las conexiones, cada nodo se colorea según cuánto retiene y se mide si el tiempo va dentro del roadmap o es un desvío. La evidencia más sólida para no olvidar es la práctica de recuperación con espaciado (Carpenter, Pan y Butler, 2022; Rawson y Dunlosky).

## Opciones

1. **Lista plana de habilidades**: no muestra dependencias ni el camino.
2. **Grafo con tablas `habilidad` y `habilidad_relacion`**, dibujado con una librería de grafos.
3. **Rutas prediseñadas** (estilo cursos): justo lo que Isaac no quiere.

## Decisión

Opción 2.

- `habilidad`: `nombre`, `nivel_percibido` (1–5), `en_roadmap boolean`, `area_id`.
- `habilidad_relacion (origen_id, destino_id)`, única por par y sin ciclos de un solo paso. La persona crea y borra las conexiones.
- **Retención** = % de aciertos en los repasos FSRS (`ts-fsrs`, ADR 0014) de las preguntas enlazadas a la habilidad en 28 días. Verde ≥ 80 %, ámbar 50–79 %, rojo < 50 %, gris sin repasos. Es una función pura con vectores en `contracts/vectores-habilidades.json`.
- **% dentro del roadmap** = minutos de registros en habilidades `en_roadmap` / minutos totales de la semana.
- Dibujo con **React Flow** (`@xyflow/react`), cargado solo en esa pantalla.

## Consecuencias

- El tipo `HABILIDAD` gana el grafo; RF-HBL (HU-65..68) es nuevo.
- Nueva dependencia (React Flow) cargada de forma diferida para no afectar el rendimiento de Hoy (RNF-05).
- Riesgo: el grafo es difícil de usar en el celular. En el teléfono se muestra como lista por niveles con el grafo como vista opcional.

## Cuándo revisarla

Si con 30 habilidades el grafo deja de leerse o si la retención por FSRS no se parece al dominio que percibe la persona.
