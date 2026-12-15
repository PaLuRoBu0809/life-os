# RF-CAL — Plantilla semanal y calendario

Decisión: ADR 0016 (Google Calendar). Fuente: `mi-vida.md` §2. Los recordatorios de hábitos siguen con Web Push (ADR 0005).

## HU-76 Plantilla semanal por franjas (Must · R2)
Como usuario quiero una plantilla de la semana con bloques flexibles por franja, para tener una guía sin horario rígido.
- Dado que creo el bloque "Gimnasio" de lunes a viernes en la franja mañana, de 06:00 a 07:30
  Cuando abro la semana
  Entonces aparece cada día en su franja
- Dado que un bloque se cruza con otro el mismo día
  Cuando guardo
  Entonces veo el aviso del cruce y puedo guardarlo igual

## HU-77 Ajuste del día (Must · R2)
- Dado que hoy no puedo ir al gimnasio en la mañana
  Cuando muevo el bloque a la tarde, lo salto o agrego uno nuevo
  Entonces cambia solo el día de hoy y la plantilla queda igual

## HU-78 Sincronizar con Google Calendar (Must · R2)
- Dado que conecto Google Calendar desde Cuenta
  Cuando acepto el permiso
  Entonces se crea el calendario "Life OS" y los bloques de los próximos 14 días aparecen como eventos
- Dado que muevo o salto un bloque en Life OS
  Cuando se sincroniza
  Entonces el evento cambia o se borra en Google Calendar en menos de 1 minuto
- Dado que revoqué el permiso en Google
  Cuando la app intenta sincronizar
  Entonces veo "Vuelve a conectar Google Calendar" y la app sigue funcionando sin él

## HU-79 Planeado vs. hecho (Should · R2)
- Dado que hoy tenía 3 bloques y registré check-in en los hábitos de 2
  Cuando cierro el día o abro la revisión semanal
  Entonces veo "2 de 3 bloques cumplidos" y el % de la semana
