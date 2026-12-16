# Spec 003 — Áreas y asistente de hábitos

- **Historias:** HU-14, HU-17 (`docs/requisitos/RF-TIP.md`), HU-07 (`docs/requisitos/RF-HAB.md`). HU-15 (métricas del tipo Personalizado) es R1.5 y va en una segunda entrega de esta spec.
- **ADRs:** 0009 (diseño), 0011 (tipos), 0013 (niveles de check-in), 0015 (prioridades)
- **Release:** R1a (tarea R1.3) · **Estado:** en construcción

## Objetivo

La persona crea sus áreas y, con un asistente de 6 pasos, sus hábitos medidos según su tipo. Los hábitos del día aparecen en Hoy escritos como frase "Si…, entonces…".

## Criterios de aceptación

1. (HU-14) CUANDO creo un área con nombre, ícono y color y guardo, EL SISTEMA DEBE mostrarla en Áreas sin recargar.
2. SI el nombre del área está vacío o pasa de 40 caracteres, ENTONCES EL SISTEMA DEBE mostrar el error en el campo y no guardar.
3. (HU-17) CUANDO elijo un tipo en el paso 1, EL SISTEMA DEBE mostrar qué registra, qué calcula, su KPI principal y qué me preguntará.
4. (HU-17) Los tipos de releases ya abiertos (hoy R1a: Fuerza y Personalizado) se pueden elegir; los demás aparecen como "Pronto" y no se pueden elegir. HU-17 nombra Estudio y Lectura: ADR 0015 aplaza Estudio y deja Lectura en R1b, y gana el ADR.
5. (HU-07) El asistente recorre 6 pasos: tipo; área y objetivo (opcional); plan si-entonces y días; métrica y meta; reflexión (nivel por defecto y preguntas del tipo); recordatorio (hora opcional). Se puede volver atrás sin perder lo escrito.
6. (HU-07) CUANDO elijo Fuerza y llego a "Métrica y meta", EL SISTEMA DEBE traer precargado el KPI del tipo y la meta "3 sesiones por semana", editable.
7. SI no tengo áreas, ENTONCES el paso 2 DEBE dejarme crear una ahí mismo.
8. (HU-07) CUANDO termino y guardo, EL SISTEMA DEBE crear el hábito y mostrarlo en Hoy los días elegidos como "Si salgo de clase, entonces voy al gimnasio".
9. SI la acción está vacía o no elegí ningún día, ENTONCES EL SISTEMA NO DEBE dejar pasar del paso 3.

### Segunda entrega · R1.5 Personalizado (HU-15, P-10)

12. CUANDO la persona elige Personalizado, el paso "Métrica y meta" DEBE pedir una o varias métricas (máximo 8) con nombre, forma (número, duración, sí/no, escala 1–5, texto o lista), unidad, dirección (más, menos o rango), periodo (día, semana, mes) y meta; la primera queda como principal y se puede cambiar.
13. SI falta el nombre, una lista tiene menos de 2 opciones, un rango no tiene mínimo y máximo (o el máximo es menor), o no hay exactamente una principal, ENTONCES el paso no avanza y dice qué falta.
14. CUANDO se registra un check-in Estándar o Profundo de un hábito Personalizado, EL SISTEMA DEBE mostrar un campo por métrica según su forma y guardar `check_in.datos = { valores: { [metricaId]: valor } }` validado contra la forma de cada métrica (una duración negativa o una opción fuera de la lista no se guarda y se dice cuál).
15. El KPI del hábito es su métrica principal agregada en su periodo (suma, promedio o conteo según la forma) y su % de cumplimiento según la dirección, con `contracts/vectores-personalizado.json`.
16. La base impide dos métricas principales en el mismo hábito y un rango incompleto.

## Qué pasa cuando algo falla

- Sin conexión o la base rechaza: el asistente conserva lo escrito y muestra "No pudimos guardar. Inténtalo de nuevo."; nada se pierde.
- Un tipo "Pronto" no se puede elegir (botón deshabilitado con la etiqueta "Pronto").

## Fuera de alcance

- Avisos push (R1.11): el paso 6 solo guarda la hora en `habito.hora`.
- Crear metas desde el asistente (metas por niveles, R1c): el paso 2 solo enlaza metas que ya existan.
- Editar y archivar hábitos y áreas (HU-18, R2).

## Preguntas abiertas

Ninguna bloqueante.
