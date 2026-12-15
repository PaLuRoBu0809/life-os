import type { ColorDeArea, IconoDeArea } from '../domain/area.ts';
import { COLOR, ICONO } from './estilosDeArea.ts';

interface PropsInsignia {
  readonly icono: IconoDeArea;
  readonly color: ColorDeArea;
  readonly tamano?: 'normal' | 'pequeno';
}

/** Círculo de color con el ícono del área. */
export function InsigniaDeArea({ icono, color, tamano = 'normal' }: PropsInsignia) {
  const { Icono } = ICONO[icono];
  const clases = tamano === 'normal' ? 'size-10' : 'size-7';
  return (
    <span
      aria-hidden="true"
      className={`${clases} flex shrink-0 items-center justify-center rounded-full text-white`}
      style={{ backgroundColor: COLOR[color].hex }}
    >
      <Icono className={tamano === 'normal' ? 'size-5' : 'size-4'} />
    </span>
  );
}
