import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { View } from 'react-native';

import { ENERGIAS, guardarLlegada, type Dia, type Energia } from '@/features/hoy';
import { BotonIcono, Marco, Opcion, Tarjeta, Texto } from '@/shared/ui';

import { AhoraNo } from './ahora-no';
import { DE_CUATRO, NOMBRE_ENERGIA } from './textos';

const QUE_PASA: Readonly<Record<Energia, string>> = {
  baja: 'Te sugiero acortar algo',
  normal: 'El plan tal cual',
  alta: 'Puedes sumar un bloque',
};

const SUENO_INICIAL = 7;
const MEDIA_HORA = 0.5;
const HORAS_DIA = 24;

type Props = {
  readonly dia: Dia;
  readonly alPosponer: () => void;
  readonly alSeguir: () => void;
};

/** HU-HOY-02. Mockup: Hoy › HdLlegada. */
export function PasoLlegada({ dia, alPosponer, alSeguir }: Props) {
  const [energia, setEnergia] = useState<Energia | null>(dia.energia);
  const [sueno, setSueno] = useState<number | null>(dia.sueno);

  const cambiarSueno = (paso: number) =>
    setSueno(sueno === null ? SUENO_INICIAL : Math.min(HORAS_DIA, Math.max(0, sueno + paso)));
  const seguir = async () => {
    await guardarLlegada(dia.fecha, { energia: energia ?? undefined, sueno: sueno ?? undefined });
    alSeguir();
  };

  return (
    <Marco
      pasos={DE_CUATRO(1)}
      antetitulo="Organiza tu día"
      titulo="Buenos días, ¿cómo llegas?"
      descripcion="Si llegas con poca energía, te sugiero qué mover; tú decides."
      otra={{ texto: 'Saltar', alTocar: alSeguir }}
      seguir={{ texto: 'Siguiente: tu plan', alTocar: () => void seguir() }}
    >
      <View accessibilityRole="radiogroup" accessibilityLabel="Energía" className="gap-3">
        {ENERGIAS.map((opcion) => (
          <Opcion
            key={opcion}
            titulo={NOMBRE_ENERGIA[opcion]}
            detalle={QUE_PASA[opcion]}
            elegida={energia === opcion}
            alElegir={() => setEnergia(opcion)}
          />
        ))}
      </View>
      <Tarjeta className="gap-2">
        <Texto variante="etiqueta">HORAS DE SUEÑO · OPCIONAL</Texto>
        <View className="flex-row items-center justify-between">
          <BotonIcono
            icono={Minus}
            etiqueta="Media hora menos"
            alTocar={() => cambiarSueno(-MEDIA_HORA)}
          />
          <Texto variante="cifra" accessibilityLiveRegion="polite">
            {sueno === null ? '—' : `${String(sueno).replace('.', ',')} h`}
          </Texto>
          <BotonIcono
            icono={Plus}
            etiqueta="Media hora más"
            alTocar={() => cambiarSueno(MEDIA_HORA)}
          />
        </View>
      </Tarjeta>
      <AhoraNo alTocar={alPosponer} />
    </Marco>
  );
}
