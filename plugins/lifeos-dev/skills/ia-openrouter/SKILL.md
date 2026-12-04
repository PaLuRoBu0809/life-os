---
name: ia-openrouter
description: Cómo implementar la IA de Life OS con OpenRouter gratuito desde Edge Functions (lista de modelos con respaldo, tope diario, salida validada con Zod, revisor de cifras, lote nocturno, Coach y evals). Úsala al tocar supabase/functions/_shared/ia, ia-lote, ia-interpretar, coach o evals/.
---

# IA con OpenRouter `:free`

Fuente de verdad: `CLAUDE.md` §8, ADR 0007, ADR 0012, ADR 0014 y `docs/ia.md`.

## Reglas que no se negocian

1. Los números los calcula el código; la IA recibe un resumen ya calculado.
2. Solo `supabase/functions/_shared/ia/` llama a OpenRouter (el hook lo bloquea en otro sitio).
3. A la IA nunca van nombre, correo ni `user_id`.
4. Toda salida se valida con Zod; un reintento y luego se omite.
5. La IA propone; la persona confirma.
6. Cambiar un prompt (`_shared/ia/prompts/`) o la lista (`_shared/ia/modelos.ts`) exige evals y `evals/results.md`.

## Cliente

```ts
// supabase/functions/_shared/ia/cliente-openrouter.ts
const modelos = (Deno.env.get('LIFEOS_IA_MODELOS') ?? '').split(',').map((m) => m.trim()).filter(Boolean);

export async function pedirJson<T>(esquema: z.ZodType<T>, mensajes: Mensaje[], funcion: string): Promise<T | null> {
  if (await topeAlcanzado()) return null;
  const inicio = Date.now();
  for (const modelo of modelos) {
    if (Date.now() - inicio > 45_000) break;
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: AbortSignal.timeout(20_000),
      headers: { Authorization: `Bearer ${Deno.env.get('OPENROUTER_API_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelo, messages: mensajes, response_format: { type: 'json_object' } }),
    }).catch(() => null);
    if (!r) continue;
    if (r.status === 401 || r.status === 403) return null;      // llave inválida: no probar más
    if (!r.ok) continue;                                         // 429, 5xx: siguiente modelo
    const cuerpo = await r.json();
    await registrarUso(funcion, modelo, cuerpo.usage);
    const valido = esquema.safeParse(extraerJson(cuerpo.choices?.[0]?.message?.content));
    if (valido.success && cuerpo.choices?.[0]?.finish_reason === 'stop') return valido.data;
  }
  return null;
}
```

## Revisor de cifras

`validar-cifras.ts`: extrae números del texto (acepta "2,1 %", "78,3 kg", "1.420") y verifica que cada uno exista en el resumen con tolerancia de redondeo a 1 decimal. Si alguno no existe → `aprobado = false`. Tiene pruebas unitarias con casos que deben pasar y casos que deben bloquearse.

## Lote nocturno (`ia-lote`)

Por usuario con actividad: resumen (código) → intérprete solo si hay notas → analista → revisor de cifras (código) → revisor de tono (modelo distinto) → `analisis`. Los domingos, memoria semanal de ~200 tokens.

## Preguntas de estudio

Contexto cerrado con los `fragmento_material` del tema; pide `{ enunciado, respuesta, cita }`; descarta las que tengan una cita que no aparezca en algún fragmento (normalizando espacios y mayúsculas); guarda como `PENDIENTE`.

## Evals

Un JSON por caso en `evals/<funcion>/`; correr contra cada modelo; anotar en `evals/results.md` (fecha, prompt, modelo, casos OK, críticos, latencia, decisión).
