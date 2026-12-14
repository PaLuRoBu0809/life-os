import { Share, SquarePlus, X } from 'lucide-react';
import { useState } from 'react';
import { debeMostrarGuiaIos, type EntornoDelNavegador } from '../domain/instalacion.ts';

const CLAVE_GUIA_CERRADA = 'lifeos.guia-ios-cerrada';

interface NavigatorDeSafari extends Navigator {
  readonly standalone?: boolean;
}

const leerEntorno = (): EntornoDelNavegador => {
  const navegador: NavigatorDeSafari = window.navigator;
  const modoStandalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  return {
    agenteDeUsuario: navegador.userAgent,
    puntosTactiles: navegador.maxTouchPoints,
    instalada: modoStandalone || navegador.standalone === true,
  };
};

const guiaYaCerrada = (): boolean => window.localStorage.getItem(CLAVE_GUIA_CERRADA) === '1';

/** HU-02: Safari de iOS no ofrece instalar por sí solo; esta guía explica cómo hacerlo. */
export function GuiaInstalacionIos() {
  const [visible, setVisible] = useState(() => !guiaYaCerrada() && debeMostrarGuiaIos(leerEntorno()));

  if (!visible) return null;

  const cerrar = () => {
    window.localStorage.setItem(CLAVE_GUIA_CERRADA, '1');
    setVisible(false);
  };

  return (
    <aside
      aria-labelledby="titulo-guia-ios"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-10 mx-auto max-w-md rounded-2xl border border-borde bg-superficie p-4 shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 id="titulo-guia-ios" className="font-titulo text-base font-semibold text-tinta">
          Instala Life OS en tu iPhone
        </h2>
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar guía de instalación"
          className="-m-2 flex size-11 items-center justify-center text-tinta-suave"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      <ol className="mt-2 space-y-1.5 text-[15px] text-tinta">
        <li className="flex items-center gap-2">
          1. Toca <Share aria-hidden="true" className="size-4 text-verde" /> <strong>Compartir</strong>
        </li>
        <li className="flex items-center gap-2">
          2. Elige <SquarePlus aria-hidden="true" className="size-4 text-verde" />
          <strong>Agregar a inicio</strong>
        </li>
      </ol>
    </aside>
  );
}
