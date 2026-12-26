# Plan 008 — Tipo Lectura

- Migración `crear_lectura`: `libro` y `sesion_lectura` con RLS. `check_in.datos` es la fuente (`{ libroId, minutos, paginaFinal, libroTerminado, capitulo?, ideaClave?, comoLoAplico?, citas }`); el trigger `sincronizar_sesion_lectura` lo proyecta a `sesion_lectura` (crea, actualiza o borra con "No lo hice") y marca el libro terminado. `validar_pagina_de_lectura` rechaza páginas mayores que el total.
- Dominio `tipos/lectura/domain`: `libro.ts`, `calculos.ts` (% leído, página actual y anterior, validación, ideas por capítulo, libros estancados) y `tipo.ts` (esquema, KPI, alertas).
- Infraestructura: `leerLibros` con sus sesiones en una consulta, `crearLibro`, `marcarTerminado`. La clave de consulta cuelga de `datos-del-tipo`, que el check-in invalida al guardar.
- Presentación: `FormularioLectura` en el check-in (P-26), `FormularioLibro`, `PantallaBiblioteca` y `PantallaLibro` (Más → Biblioteca).
- Se abre R1b en `RELEASES_ABIERTOS`.
