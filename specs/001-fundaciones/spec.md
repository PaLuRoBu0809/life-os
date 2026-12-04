# Spec 001 — Fundaciones

- **Historias:** HU-01, HU-02, HU-03 (`docs/requisitos/RF-CTA.md`)
- **ADRs:** 0001, 0002, 0003, 0008
- **Release:** R0 · **Estado:** lista para construir (falta responder P-02 y P-04)

## Objetivo

Isaac y Pablo instalan Life OS en su teléfono, inician sesión y ven su nombre; cada uno solo ve sus datos y lo que cambia en un dispositivo aparece en el otro.

## Criterios de aceptación

1. CUANDO una persona sin sesión abre la app, EL SISTEMA DEBE mostrar la portada con "Continuar con Google" y "Recibir enlace por correo" y ningún dato.
2. CUANDO inicia sesión por primera vez, EL SISTEMA DEBE crear su fila en `perfil` con la zona horaria del navegador y mostrar "Hola, <nombre>".
3. Para cada tabla con datos de usuario, SI el usuario B consulta, inserta, actualiza o borra filas del usuario A, ENTONCES la base de datos DEBE rechazarlo o devolver vacío (prueba con dos usuarios).
4. CUANDO cierra sesión, EL SISTEMA DEBE limpiar la caché de TanStack Query y volver a la portada.
5. CUANDO la app se abre en Chrome de Android o de escritorio y cumple los criterios de instalación, EL SISTEMA DEBE ofrecer "Instalar Life OS"; instalada, abre a pantalla completa con su ícono.
6. CUANDO se abre en Safari de iPhone sin instalar, EL SISTEMA DEBE mostrar la guía "Compartir → Agregar a inicio".
7. MIENTRAS la app está abierta en dos dispositivos con conexión, CUANDO cambia `perfil.nombre_visible` en uno, EL SISTEMA DEBE mostrarlo en el otro en menos de 5 s.
8. La CI corre en cada PR: `higiene` (reglas de `scripts/calidad`) y `web` (lint, typecheck, pruebas, build).

## Qué pasa cuando algo falla

- El enlace mágico expiró: mensaje "El enlace venció; pide uno nuevo" con botón.
- Google cancelado por el usuario: vuelve a la portada sin error.
- Sin conexión al abrir: si hay sesión guardada, muestra "Sin conexión" y el último nombre; si no, la portada con aviso.

## Fuera de alcance

Áreas, hábitos, check-ins, push (R1). Offline real (R3).

## Preguntas abiertas

P-02 (métodos de login), P-04 (nombre del repo).
