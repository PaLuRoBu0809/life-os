# Spec 004 — Componentes compuestos

- **Historias:** ninguna (tarea técnica R0.3b)
- **ADRs:** 0016, 0019
- **Release:** R0 · **Estado:** en construcción (falta verla en un Android)

## Objetivo

Tener las piezas que muestran el día y sus acciones, para que Hoy (E12) y las demás secciones solo las conecten a datos.

## Criterios de aceptación

1. `LineaDeTiempo` DEBE dibujar las horas, los bloques, los huecos libres y la marca de ahora de una parte del día.
2. Cada bloque DEBE llevar el color de su área y los eventos de Google DEBEN ir en gris (DR-04).
3. CUANDO dos bloques se cruzan, EL SISTEMA DEBE dibujarlos lado a lado y avisarlo; no los mueve. Dos bloques seguidos no se cruzan.
4. SI la hora actual está fuera de la parte dibujada, ENTONCES no hay marca de ahora.
5. `Grafica` DEBE tener eje con unidad y fechas completas (DR-03), en línea o en barras. Las barras parten de cero.
6. `HojaInferior` DEBE cerrarse al tocar fuera o con Atrás. `Dialogo` DEBE ofrecer Cancelar y la acción (DR-06).
7. `TarjetaDeshacer` DEBE decir qué pasó y permitir deshacerlo.
8. Un lector de pantalla DEBE poder leer cada bloque, hueco, gráfica y botón de cerrar.

## Qué pasa cuando algo falla

- Gráfica sin datos: lo dice, sin ejes vacíos.
- Bloque que sobresale de la parte dibujada: se recorta. Uno muy corto se dibuja con un alto mínimo.

## Fuera de alcance

- Gestos y mover bloques (E13); datos reales (E12); tema oscuro.
