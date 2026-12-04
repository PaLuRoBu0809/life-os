# RF-PRO — Proyecto y validación de clientes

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
