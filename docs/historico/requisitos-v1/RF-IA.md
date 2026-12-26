# RF-IA — IA y Coach

Decisiones: ADR 0007 (OpenRouter `:free`), ADR 0012 (flujo de agentes). Detalle: `docs/ia.md`. Regla: la app funciona completa sin IA (RNF-09).

## HU-41 Registro por voz (Could · R3)
Como usuario quiero dictar lo que hice y que se convierta en registros, para no llenar formularios.
- Dado que dicto "hice sentadilla 3 por 8 con 60 y leí 20 minutos"
  Cuando el intérprete responde
  Entonces veo dos registros propuestos (Fuerza y Lectura) validados con el esquema de su tipo, y nada se guarda hasta que confirmo
- Dado que el intérprete devuelve algo que no cumple el esquema
  Cuando falla el reintento
  Entonces veo el texto transcrito para registrar a mano

## HU-42 Análisis del check-in (Should · R3)
Como usuario quiero un análisis que una mis números con lo que conté, para entender por qué rindo así.
- Dado que guardé check-ins durante el día
  Cuando corre el lote nocturno
  Entonces cada check-in con texto recibe un análisis de máximo 90 palabras con 1 o 2 acciones
- Dado que el análisis cita un número que no está en el resumen calculado
  Cuando el revisor lo valida
  Entonces el análisis se bloquea y no se muestra
- Dado que la IA no está disponible
  Cuando abro el resumen de la sesión
  Entonces veo las cifras sin la sección de análisis

## HU-51 Alertas con causas (Should · R3)
- Dado que la regla "1RM cae más de 3 % en 3 sesiones" se dispara
  Cuando corre el lote nocturno
  Entonces la alerta de Hoy agrega una causa probable con su evidencia ("dormiste menos de 6 h en 2 de ellas") o dice que no hay evidencia suficiente

## HU-52 Coach conversacional (Could · R3)
Como usuario quiero hablar con un Coach que consulta mis datos, para preguntar qué está fallando y qué hacer.
- Dado que pregunto "¿por qué pierdo fuerza en banca?"
  Cuando el Coach responde
  Entonces la respuesta usa cifras obtenidas por funciones de la app y dice de qué datos salen
- Dado que no hay datos suficientes
  Cuando pregunto
  Entonces el Coach lo dice en vez de suponer
- Dado que el cupo diario de IA está por agotarse
  Cuando abro el Coach
  Entonces veo cuántas consultas quedan hoy

## HU-80 Exportar mi semana (Must · R2)
Como usuario quiero exportar el resumen de mi semana en Markdown o JSON, para pegarlo en Claude y pedir una retrospectiva (ADR 0019).
- Dado que toco "Exportar mi semana"
  Cuando elijo Markdown
  Entonces se copia un resumen con las cifras ya calculadas por módulo (gimnasio, proyectos, habilidades, lectura, mindset, metas) y sin nombre, correo ni identificadores
- Dado que una semana no tiene datos de un módulo
  Cuando exporto
  Entonces ese módulo dice "Sin registros" en vez de omitirse

## HU-81 Conector MCP de solo lectura para Claude (Should · R2)
Como usuario quiero agregar Life OS como conector en Claude, para que Claude analice mis datos sin copiar y pegar (ADR 0019).
- Dado que genero un token personal en Cuenta
  Cuando lo agrego en Claude como conector personalizado
  Entonces Claude puede llamar `obtener_resumen_semanal`, `obtener_gimnasio`, `obtener_proyectos`, `obtener_habilidades`, `obtener_notas` y `obtener_metas`, y solo ve mis datos
- Dado que el token de Isaac llama a la función
  Cuando pide datos
  Entonces nunca recibe datos de Pablo (RLS)
- Dado que Claude intenta escribir o borrar
  Cuando llama al servidor
  Entonces no existe ninguna herramienta que lo permita
- Dado que revoco el token
  Cuando Claude vuelve a llamar
  Entonces recibe un error de autorización
