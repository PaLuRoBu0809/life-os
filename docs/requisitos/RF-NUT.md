# RF-NUT — Nutrición

Datos de salud (RNF-13). Lenguaje neutro: rangos y metas, nunca restricción ni juicios. Sin dietas extremas.

## HU-37 Comidas plantilla (Should · R2)
- Dado que guardo "Arroz, pollo y ensalada" con 640 kcal, P 42 g, C 70 g, G 14 g
  Cuando la registro otro día
  Entonces basta un toque y se suma a las calorías y la proteína del día en Hoy
- Dado que registré comidas hoy
  Cuando abro Hoy
  Entonces veo la última comida y el KPI de calorías (valor / meta) con proteína en la tendencia

## HU-38 Foto del plato (Could · R3)
- Dado que tomo una foto del plato
  Cuando la IA responde
  Entonces propone calorías y macros con un rango, y nada se guarda hasta que confirmo o corrijo
- Dado que la IA no está disponible
  Cuando subo la foto
  Entonces la app ofrece el registro manual sin error

## HU-61 Modo ligero: peso, porciones y cardio (Should · R2)
Como usuario quiero llevar mi alimentación sin contar calorías, con mi peso, porciones y cardio, para ajustar según la tendencia (`mi-vida.md` §3.6). Variante `LIGERO` del tipo Nutrición (P-19); P-05 no aplica en este modo.
- Dado que registro mi peso varios días de la semana
  Cuando veo Gimnasio o Hoy
  Entonces veo el promedio semanal y su cambio frente a la semana anterior
- Dado que registro una comida
  Cuando la guardo
  Entonces basta un toque para la porción (menos / normal / más) y la nota es opcional
- Dado que mi fase es "volumen" y el promedio semanal bajó o no cambió durante 2 semanas seguidas
  Cuando abro Hoy
  Entonces veo la sugerencia "Considera subir un poco las porciones o bajar el cardio", y no cambia nada sin que yo decida
- Dado que mi fase es "definición" y el promedio semanal subió o no cambió durante 2 semanas seguidas
  Cuando abro Hoy
  Entonces veo la sugerencia equivalente (bajar porciones o subir cardio), con lenguaje neutro y sin cifras de dieta
- Dado que tengo menos de 2 semanas con al menos 2 pesajes cada una
  Cuando se evalúa la tendencia
  Entonces no se muestra sugerencia
