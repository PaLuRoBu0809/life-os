import { useState } from 'react';

import type { BloqueEnLinea } from '../bloques/bloque';
import {
  Boton,
  COLOR_AREA,
  Dialogo,
  Grafica,
  HojaInferior,
  LineaDeTiempo,
  Tarjeta,
  TarjetaDeshacer,
  Texto,
  type PuntoGrafica,
} from './index';

const h = (hora: number, minuto = 0) => hora * 60 + minuto;

/** Un día ficticio con cada variante de bloque. */
const BLOQUES: readonly BloqueEnLinea[] = [
  {
    id: '1',
    titulo: 'Leer',
    detalle: '10 páginas',
    area: 'lectura',
    estado: 'hecho',
    inicio: h(6, 30),
    fin: h(7),
  },
  {
    id: '2',
    titulo: 'Rutina de ejemplo',
    detalle: '5 ejercicios',
    area: 'gimnasio',
    estado: 'hecho',
    inicio: h(7),
    fin: h(8, 15),
  },
  {
    id: '3',
    titulo: 'Tarea de ejemplo',
    detalle: 'En curso',
    area: 'proyectos',
    estado: 'en_curso',
    foco: true,
    inicio: h(9),
    fin: h(11),
  },
  {
    id: '4',
    titulo: 'Tema de ejemplo',
    detalle: 'Repaso',
    area: 'aprendizaje',
    estado: 'planeado',
    inicio: h(14),
    fin: h(15),
  },
  {
    id: '5',
    titulo: 'Reunión',
    area: 'google',
    estado: 'planeado',
    inicio: h(14, 30),
    fin: h(15, 30),
  },
  {
    id: '6',
    titulo: 'Evento de Google',
    area: 'google',
    estado: 'planeado',
    inicio: h(16),
    fin: h(17),
  },
];

const PUNTOS: readonly PuntoGrafica[] = [
  { fecha: '2026-11-23', valor: 60 },
  { fecha: '2026-11-30', valor: 62.5 },
  { fecha: '2026-12-07', valor: 62 },
  { fecha: '2026-12-14', valor: 65 },
  { fecha: '2026-12-21', valor: 67.5 },
];

export function MuestraCompuestos() {
  const [hoja, setHoja] = useState(false);
  const [dialogo, setDialogo] = useState(false);
  const cerrarDialogo = () => setDialogo(false);
  return (
    <>
      <Tarjeta>
        <LineaDeTiempo
          ventana={{ inicio: h(6), fin: h(18) }}
          bloques={BLOQUES}
          huecos={[{ inicio: h(11), fin: h(14) }]}
          ahora={h(10, 20)}
          alTocarBloque={() => setHoja(true)}
          alTocarHueco={() => setHoja(true)}
        />
      </Tarjeta>
      <Tarjeta>
        <Grafica titulo="Línea" unidad="kg" puntos={PUNTOS} color={COLOR_AREA.gimnasio.color} />
      </Tarjeta>
      <Tarjeta>
        <Grafica
          tipo="barras"
          titulo="Barras"
          unidad="h"
          puntos={PUNTOS}
          color={COLOR_AREA.proyectos.color}
        />
      </Tarjeta>
      <TarjetaDeshacer texto="Bloque movido a las 7 pm" alDeshacer={() => undefined} />
      <Boton tipo="secundario" texto="Abrir hoja" alTocar={() => setHoja(true)} />
      <Boton tipo="secundario" texto="Abrir diálogo" alTocar={() => setDialogo(true)} />
      <HojaInferior visible={hoja} titulo="Hoja de ejemplo" alCerrar={() => setHoja(false)}>
        <Texto>Se cierra tocando fuera o con Atrás.</Texto>
        <Boton texto="Listo" alTocar={() => setHoja(false)} />
      </HojaInferior>
      <Dialogo
        visible={dialogo}
        tipo="peligro"
        titulo="¿Borrar la nota?"
        descripcion="Es un ejemplo: no se borra nada."
        textoAccion="Borrar"
        alConfirmar={cerrarDialogo}
        alCancelar={cerrarDialogo}
      />
    </>
  );
}
