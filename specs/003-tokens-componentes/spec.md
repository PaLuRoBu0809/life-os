# Spec 003 — Tokens y componentes simples

- **Historias:** ninguna (tarea técnica R0.3a)
- **ADRs:** 0016
- **Release:** R0 · **Estado:** en construcción (falta verla en un Android)

## Objetivo

Que todas las pantallas se armen con las mismas piezas y que un cambio de color o tamaño se haga en un solo archivo.

## Criterios de aceptación

1. Los colores, tamaños, fuentes y radios de `docs/diseno.md` DEBEN vivir en `app/src/shared/ui/tokens.ts`, y `tailwind.config.js` DEBE importarlos.
2. Fuera de `tokens.ts` NO DEBE haber colores sueltos (DR-10).
3. Todo texto de área y de estado DEBE tener contraste ≥ 4,5:1 (RNF-04) y ningún tamaño baja de 11.
4. Existen `Tarjeta`, `TarjetaArea`, `Chip`, `BarraProgreso`, `Anillo`, `Pasos`, `Vacio`, `Aviso`, `Encabezado`, `BarraInferior` y `BotonFlotante`, cada uno con prueba de render.
5. Los controles de solo ícono DEBEN tener `accessibilityLabel` (DR-09).
6. `BarraInferior` DEBE tener cinco pestañas (`docs/diseno.md` § Navegación).
7. MIENTRAS la app corre en desarrollo, `/muestra` DEBE enseñar todos los componentes.

## Qué pasa cuando algo falla

- Inter no carga: la app abre con la fuente del sistema.
- Un avance fuera de 0–1 se dibuja en el límite, sin salirse de la barra.

## Fuera de alcance

- Hojas, diálogos, gráficas y línea de tiempo (E4); conectar la barra a las rutas (E11 y E12); tema oscuro.
