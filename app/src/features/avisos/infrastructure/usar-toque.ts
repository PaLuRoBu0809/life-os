import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { TIPO_DESCANSO } from './descanso';

/** Al tocar el recordatorio de un bloque, su botón Abrir o su descanso, devuelve el id del bloque (HU-HOY-18). */
export function useRecordatorioTocado(alTocar: (bloqueId: string) => void): void {
  const respuesta = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const { tipo, id } = respuesta?.notification.request.content.data ?? {};
    if ((tipo !== 'bloque' && tipo !== TIPO_DESCANSO) || typeof id !== 'string') return;
    // Sin esto, volver a abrir la app repetiría el toque.
    Notifications.clearLastNotificationResponse();
    alTocar(id);
    // Solo cuenta un toque nuevo, no que la pantalla se vuelva a dibujar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [respuesta]);
}
