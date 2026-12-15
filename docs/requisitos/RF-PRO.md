# RF-PRO — Proyecto y validación de clientes

Desde el 2026-12-14 (P-20) el tipo Proyecto mide sobre todo **avance de construcción y dirección** (HU-62..64, R1c). La validación de clientes (HU-33..36) queda como parte **opcional** y aplazada (ADR 0015). Fuentes del método: OKR (Doerr, *Measure What Matters*), indicadores de avance y de resultado (*4 Disciplines of Execution*) y Scorecard de EOS; ver `mi-vida.md` §4.

Tipo de seguimiento "Proyecto / pipeline". Método: *The Mom Test* (Rob Fitzpatrick): hechos sobre conducta pasada y compromisos, no opiniones ni elogios.

## HU-33 Ficha de conversación (Must · R2)
Como fundador quiero registrar cada conversación con un cliente potencial en una ficha, para validar con hechos.
- Dado que visito un taller
  Cuando creo la ficha
  Entonces registro negocio, ciudad, persona y rol, problema que mencionó (sin que yo lo sugiera), cómo lo resuelve hoy, cuánto le cuesta, intentos previos, compromiso, citas textuales y señal 1–5
- Dado que elijo el compromiso
  Cuando abro la lista
  Entonces las opciones son: ninguno, segunda reunión, me presentó a otro, piloto, pago

## HU-34 Tablero de validación (Should · R2)
- Dado que tengo fichas de la semana
  Cuando abro el área
  Entonces veo conversaciones por semana vs meta, % con problema confirmado y % con compromiso distinto de "ninguno"

## HU-35 Ranking de problemas (Should · R2)
- Dado que etiqueto el problema de cada ficha
  Cuando veo el tablero
  Entonces los problemas aparecen ordenados por cuántas fichas los mencionan

## HU-36 Registro de decisiones (Should · R2)
Como fundador quiero registrar hipótesis, evidencia y decisiones con fecha, para que el equipo sepa por qué cambió de rumbo.
- Dado que registro una decisión
  Cuando guardo
  Entonces queda con hipótesis, evidencia a favor, evidencia en contra, decisión, fecha y autor, y no se puede editar después (se agrega una nueva que la reemplaza)

## HU-62 Check-in de construcción (Must · R1c)
Como usuario quiero registrar en menos de 2 minutos qué avancé en un proyecto, para saber si avanza y si va en la dirección correcta.
- Dado que hago el check-in diario de "Life OS"
  Cuando lo guardo
  Entonces queda con: qué avancé, qué aprendí, bloqueos, siguiente paso concreto, horas de trabajo profundo y "¿me acerca a la meta?" (Sí / Parcial / No + una línea)
- Dado que dejo vacío "siguiente paso"
  Cuando guardo
  Entonces la app me lo pide una vez y luego deja guardar
- Dado que abro el proyecto al día siguiente
  Cuando se muestra
  Entonces arriba aparece el último "siguiente paso" y los bloqueos abiertos

## HU-63 OKR trimestral (Must · R1c)
Como usuario quiero definir por proyecto un objetivo trimestral con 2–4 resultados clave y 3–5 indicadores de avance semanales, para medir si crezco.
- Dado que creo el OKR "Tener Life OS como mi herramienta diaria real" con 3 resultados clave
  Cuando lo guardo
  Entonces queda como objetivo `TRIMESTRAL` con los resultados clave como objetivos hijos (ADR 0017)
- Dado que intento guardar 1 o 5 resultados clave
  Cuando confirmo
  Entonces veo "Usa de 2 a 4 resultados clave"
- Dado que termina el trimestre
  Cuando abro el OKR
  Entonces veo el % logrado de cada resultado clave y del objetivo (promedio), calculado por el código

## HU-64 Scorecard semanal (Must · R1c)
Como usuario quiero ver mis indicadores de avance de cada semana en verde o rojo con su tendencia de 13 semanas, para distinguir si falla la disciplina o la estrategia.
- Dado que un indicador es "horas de trabajo profundo ≥ 8" y esta semana sumé 6,5
  Cuando abro el Scorecard
  Entonces el indicador está en rojo con su valor y su línea de 13 semanas
- Dado que un indicador está en rojo
  Cuando cierro la revisión semanal
  Entonces pasa a la lista de problemas con un campo para la causa y la acción
- Dado que los indicadores de avance llevan 4 semanas en verde y el resultado clave no se mueve
  Cuando abro el Scorecard
  Entonces veo "Los indicadores van bien y el resultado no se mueve: revisa la estrategia"
- Dado que un indicador lleva 8 semanas seguidas en verde
  Cuando abro el Scorecard
  Entonces la app sugiere subir su meta
