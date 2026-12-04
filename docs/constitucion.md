# Constitución de Life OS

Principios no negociables. Todo agente y toda persona que construya Life OS los cumple. Cambiar uno exige un ADR aprobado por Isaac y Pablo.

## Precedencia

Instrucción actual de Isaac o Pablo > esta constitución > ADR aceptados > requisitos y RNF > specs > skills del plugin > tu criterio. Los conflictos se señalan y se registran en `preguntas-abiertas.md`; nunca se resuelven en silencio.

## P1. La especificación manda

Ningún código sin historia con ID y criterios verificables. Si la implementación muestra que la spec estaba mal, se corrige primero la spec. Código y `docs/` se actualizan en el mismo PR.

## P2. Medir para aprender, no para castigar

- Cada hábito se mide con el instrumento de su tipo, nunca con un formulario genérico cuando existe un tipo.
- Un check-in deja un aprendizaje: datos, estado y reflexión.
- La constancia es un % de 28 días; no existen rachas que vuelven a cero.
- La app nunca avergüenza: un fallo se registra con su motivo y se usa para ajustar el plan.

## P3. Los números los calcula el código

Volumen, 1RM, constancia, KPIs, nota necesaria y alertas son funciones puras con pruebas y vectores compartidos. La IA nunca calcula: interpreta un resumen ya calculado y cita sus cifras.

## P4. La IA propone, la persona decide

Nada que genere la IA se guarda como dato sin confirmación: registros por voz, estimaciones de comida, preguntas de estudio, tipos sugeridos. La app funciona completa sin IA.

## P5. Privacidad por defecto

- Cada usuario ve solo sus datos (RLS en todas las tablas, probado con dos usuarios).
- A la IA nunca va nada que identifique a la persona.
- Comida, peso, sueño y ánimo son datos de salud: el usuario puede exportarlos y borrarlos.
- Los secretos viven solo en el servidor.

## P6. Poca fricción, pocos avisos

Registrar un hábito toma un toque; un check-in estándar, menos de 60 s. Máximo 4 notificaciones al día por defecto, con horas de silencio. Si una función agrega fricción sin aumentar el uso, se quita.

## P7. Simple antes que completo

Una rebanada vertical a la vez. Sin abstracciones "por si acaso" (YAGNI). Se elige la opción gratuita y mantenible por dos personas. Lo que no está en el alcance de la v1 no se construye sin pedirlo.

## P8. Evidencia antes que opinión

Las decisiones de producto se apoyan en evidencia (investigación de hábitos, aprendizaje y cambio de conducta) o en datos de uso. Las fuentes se citan en el documento que toma la decisión.
