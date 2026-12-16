# Plan 010 — Notas

- Sin migración: `nota`, `buscar_notas` y los triggers de "Sin enlace" ya existen (`crear_nucleo`); `crear_lectura` suma el de `libro`.
- `features/notas`: dominio (`nota.ts`: título por defecto, etiquetas, estado del enlace; `resaltado.ts`: tramos sin tildes y por raíz, como el diccionario `spanish`), infraestructura (`leerNotas`, `buscarNotas`, `guardarNota`, `borrarNota`), hooks y presentación (`EditorDeNota`, `TarjetaNota`, `PantallaNotas`, `NotasEnlazadas`).
- La feature no importa otras: la app le pasa `describirEnlace` (nombre y camino del libro o del hábito).
- Navegación: pestaña Notas (5 en total).
