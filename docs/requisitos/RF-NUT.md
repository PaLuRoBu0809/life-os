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
