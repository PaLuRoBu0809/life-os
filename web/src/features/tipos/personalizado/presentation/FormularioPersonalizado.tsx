import { useState } from 'react';
import { cn } from '@/shared/ui/cn.ts';
import type { PropsFormularioDelTipo } from '../../presentation/formularios.ts';
import { esquemaDatosPersonalizado, type DatosPersonalizado, type ValorDeMetrica } from '../domain/esquema.ts';
import { ESCALA_MAXIMA, ESCALA_MINIMA, esquemaConfigPersonalizado, validarDatos, type Metrica } from '../domain/metrica.ts';

const claseEtiqueta = 'block text-[13px] font-medium text-tinta-suave';
const claseCampo = 'min-h-11 w-full rounded-xl border border-borde bg-fondo px-3 text-[16px] text-tinta';

function Opcion({ elegida, onClick, children }: { readonly elegida: boolean; readonly onClick: () => void; readonly children: string }) {
  return (
    <button
      type="button"
      aria-pressed={elegida}
      onClick={onClick}
      className={cn('min-h-11 min-w-11 rounded-full border px-4 font-medium', elegida ? 'border-verde bg-verde text-white' : 'border-borde bg-superficie text-tinta')}
    >
      {children}
    </button>
  );
}

function CampoDeMetrica({ metrica, valor, alCambiar }: { readonly metrica: Metrica; readonly valor: ValorDeMetrica | undefined; readonly alCambiar: (valor: ValorDeMetrica | undefined) => void }) {
  const id = `metrica-${metrica.id}`;
  const etiqueta = metrica.unidad ? `${metrica.nombre} (${metrica.unidad})` : metrica.nombre;

  if (metrica.forma === 'SI_NO' || metrica.forma === 'ESCALA' || metrica.forma === 'LISTA') {
    const opciones: readonly { readonly texto: string; readonly valor: ValorDeMetrica }[] =
      metrica.forma === 'SI_NO'
        ? [
            { texto: 'Sí', valor: true },
            { texto: 'No', valor: false },
          ]
        : metrica.forma === 'ESCALA'
          ? Array.from({ length: ESCALA_MAXIMA - ESCALA_MINIMA + 1 }, (_, indice) => ({ texto: String(indice + ESCALA_MINIMA), valor: indice + ESCALA_MINIMA }))
          : metrica.opciones.map((opcion) => ({ texto: opcion, valor: opcion }));
    return (
      <fieldset className="space-y-2">
        <legend className={claseEtiqueta}>{etiqueta}</legend>
        <div className="flex flex-wrap gap-2">
          {opciones.map((opcion) => (
            <Opcion key={opcion.texto} elegida={valor === opcion.valor} onClick={() => alCambiar(valor === opcion.valor ? undefined : opcion.valor)}>
              {opcion.texto}
            </Opcion>
          ))}
        </div>
      </fieldset>
    );
  }

  if (metrica.forma === 'TEXTO') {
    return (
      <div className="space-y-1">
        <label htmlFor={id} className={claseEtiqueta}>
          {etiqueta}
        </label>
        <textarea id={id} value={typeof valor === 'string' ? valor : ''} onChange={(evento) => alCambiar(evento.target.value || undefined)} className={cn(claseCampo, 'min-h-20 py-2')} />
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <label htmlFor={id} className={claseEtiqueta}>
        {etiqueta}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={typeof valor === 'number' ? valor : ''}
        onChange={(evento) => alCambiar(evento.target.value === '' ? undefined : Number(evento.target.value))}
        className={cn(claseCampo, 'w-32')}
      />
    </div>
  );
}

/** Datos del tipo Personalizado en el check-in (HU-15): un campo por métrica según su forma. */
export function FormularioPersonalizado({ config, datos, alCambiar }: PropsFormularioDelTipo) {
  const metricas = esquemaConfigPersonalizado.safeParse(config).data?.metricas ?? [];
  const [valores, setValores] = useState<DatosPersonalizado['valores']>(() => esquemaDatosPersonalizado.safeParse(datos).data?.valores ?? {});

  if (metricas.length === 0) return <p className="text-[14px] text-tinta-suave">Este hábito no tiene métricas.</p>;

  const cambiar = (metricaId: string, valor: ValorDeMetrica | undefined) => {
    const siguientes = Object.fromEntries(Object.entries({ ...valores, [metricaId]: valor }).filter(([, actual]) => actual !== undefined)) as DatosPersonalizado['valores'];
    setValores(siguientes);
    const nuevos = { valores: siguientes };
    alCambiar(nuevos, validarDatos(metricas, nuevos));
  };

  return (
    <div className="space-y-4">
      {metricas.map((metrica) => (
        <CampoDeMetrica key={metrica.id} metrica={metrica} valor={valores[metrica.id]} alCambiar={(valor) => cambiar(metrica.id, valor)} />
      ))}
    </div>
  );
}
