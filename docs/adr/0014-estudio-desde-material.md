# ADR 0014 — Preguntas de estudio solo desde el material del usuario

- **Estado:** reemplazada en parte por ADR 0019 (2026-12-26): las tarjetas FSRS siguen; generar preguntas desde material queda para después del MVP
- **Fecha:** 2026-12-04
- **Autores:** Isaac Cano, Pablo Rodríguez

## Contexto

Para medir el aprendizaje hacen falta preguntas sobre lo que la persona estudia de verdad, no sobre "estudio" en general. Las preguntas generadas por LLM sirven para la práctica de recuperación, pero muchas no cumplen el objetivo: en un estudio con cursos de ciencia de datos, para quedarse con 5 buenas había que pedir al menos 15 ([An et al., 2025](https://arxiv.org/pdf/2507.05629)). El recuerdo libre ("escribe todo lo que recuerdes") es una forma de recuperación con amplio respaldo y no necesita IA ([retrievalpractice.org](https://www.retrievalpractice.org/braindump)).

## Decisión

1. **Toda sesión está atada a materia → tema** (HU-53).
2. Fuentes de preguntas, en orden: recuerdo libre (siempre), preguntas propias, preguntas generadas **desde el material del tema** y preguntas falladas que vuelven.
3. La IA genera preguntas **solo con contexto cerrado**: el prompt incluye únicamente los fragmentos del material del tema. Sin material, no genera.
4. Cada pregunta generada trae su respuesta y la **frase exacta de origen**. El validador (código) comprueba que la frase exista en `fragmento_material.texto`; si no, se descarta.
5. Las preguntas generadas entran como `PENDIENTE` y solo se usan al aprobarlas.
6. Se generan **una vez por material** y se guardan; una sesión de estudio no gasta solicitudes de IA.
7. Cada pregunta tiene su propio estado de memoria con **FSRS** (`ts-fsrs`): se repasa por pregunta, no por tema.

## Consecuencias

- Tablas `materia`, `tema`, `material`, `fragmento_material`, `pregunta`, `repaso` (`docs/datos.md`).
- R1 funciona sin IA (recuerdo libre + autoevaluación + preguntas propias); la generación llega en R3.
- La extracción de texto de PDF se hace en una Edge Function; imágenes de apuntes quedan fuera de la v1.
