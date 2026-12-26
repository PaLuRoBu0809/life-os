# Constitución de Life OS

Principios no negociables. Todo agente y toda persona que construya Life OS los cumple. Cambiar uno exige un ADR aprobado por Isaac y Pablo.

## Precedencia

Instrucción actual de Isaac o Pablo > esta constitución > ADR aceptados > requisitos y RNF > specs > skills del plugin > tu criterio. Los conflictos se señalan y se registran en `preguntas-abiertas.md`; nunca se resuelven en silencio.

## P1. La especificación manda

Ningún código sin historia con ID y criterios verificables. Si la implementación muestra que la spec estaba mal, se corrige primero la spec. Código y `docs/` se actualizan en el mismo PR.

## P2. El calendario es el centro y se mide para aprender, no para castigar

- Lo que haces es un bloque en el calendario; tocarlo abre su herramienta (ADR 0019).
- Cada sección mide con su propio instrumento (series con RIR, horas y OKR, niveles con evidencia, páginas), nunca con un formulario genérico.
- La constancia es un % de 28 días; no existen rachas que vuelven a cero.
- Dejar un libro, pausar una habilidad o un proyecto no baja ningún indicador.
- La app nunca avergüenza: un fallo se registra con su motivo y se usa para ajustar el plan.

## P3. Los números los calcula el código

1RM, volumen, constancia, % de OKR, estado de metas, páginas necesarias y límite de avisos son funciones puras con pruebas y vectores compartidos; la app guarda los resultados y Claude los lee (ADR 0020). La IA nunca calcula: redacta sobre un resumen ya calculado y cita sus cifras.

## P4. La IA propone, la persona decide

La app sugiere y la persona decide: nada se mueve, se aplica ni se guarda como dato sin su toque (sugerencias de huecos, etiquetas, preguntas de tarjeta). Lo que registra Claude por MCP pasa por la misma validación y se puede deshacer. La app funciona completa sin IA.

## P5. Privacidad por defecto

- Cada usuario ve solo sus datos (RLS en todas las tablas, probado con dos usuarios).
- A la IA nunca va nada que identifique a la persona.
- Comida, peso, sueño y ánimo son datos de salud: el usuario puede exportarlos y borrarlos.
- Los secretos viven solo en el servidor.

## P6. Poca fricción, pocos avisos

Registrar una serie toma menos de 5 s. Solo suenan los recordatorios: máximo 5 al día por defecto, silencio de 22:00 a 06:00; logros y resúmenes van a la bandeja. La app no trae datos fijos: todo se configura y se edita. Si una función agrega fricción sin aumentar el uso, se quita.

## P7. Simple antes que completo

Una rebanada vertical a la vez. Sin abstracciones "por si acaso" (YAGNI). Se elige la opción gratuita y mantenible por dos personas. Lo que no está en el alcance de la v1 no se construye sin pedirlo.

## P8. Evidencia antes que opinión

Las decisiones de producto se apoyan en evidencia (investigación de hábitos, aprendizaje y cambio de conducta) o en datos de uso. Las fuentes se citan en el documento que toma la decisión.
