# Glosario y convenciones

| Término | Significado |
|---|---|
| Área | Parte de la vida que nunca termina (Salud, Universidad, Negocio) |
| Objetivo | Resultado medible con fecha ("Banca 80 kg en marzo") |
| Hábito | Plan "si [disparador], entonces [acción]" con días, hora y tipo de seguimiento |
| Tipo de seguimiento | Módulo que define cómo se mide un hábito (Fuerza, Estudio…) |
| Check-in | Registro de una vez que se hizo (o no) un hábito: datos + estado + reflexión |
| Nivel de check-in | Rápido, Estándar o Profundo (ADR 0013) |
| Constancia | % de días cumplidos en los últimos 28 días en que tocaba el hábito |
| KPI | Indicador con valor, meta, barra y tendencia |
| RIR | Repeticiones en reserva: cuántas reps más se podían hacer |
| RPE | Esfuerzo percibido de la sesión (1–10) |
| 1RM estimado | Peso máximo estimado para 1 repetición; Epley: peso × (1 + reps/30) |
| Volumen | Σ series × repeticiones × peso |
| Recuerdo libre | Escribir todo lo que se recuerda de un tema sin mirar |
| FSRS | Algoritmo de repaso espaciado que programa cada pregunta según su estado de memoria |
| Lote nocturno | Corrida diaria de la IA por usuario (ADR 0012) |
| Gate | Punto de control del roadmap: 14 días de uso tras R1a y revisión de uso a los 66 días (ADR 0015) |

## Formatos

- Fechas en la UI: "viernes 4 de diciembre"; en la base: `date` local + `timestamptz`.
- "Hoy" se calcula en la zona horaria del usuario (`perfil.zona_horaria`), nunca con `toISOString()`.
- Números: coma decimal y punto de miles en la UI (`1.420`, `62,5 kg`); punto decimal en código y JSON.
- Porcentajes redondeados a entero en KPIs y a 1 decimal en comparativas.
- Pesos en kg; distancias en km; tiempos en minutos u "1h 35".

## Nombres en código

- Español técnico sin abreviaturas: `calcularUnoRmEstimado`, `useRegistrarCheckIn`, `FormularioFuerza`.
- Enums en MAYÚSCULAS: `EstadoCheckIn.HECHO`, `ClaveTipo.FUERZA`.
- Archivos de componentes en PascalCase; el resto en kebab-case.
- Ramas: `dev/<tema-corto>`. Commits: Conventional Commits con ámbito = feature (`feat(fuerza): …`).
