import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

/** Al tocar el recordatorio de un bloque, o su botón Abrir, devuelve el id del bloque (HU-HOY-18). */
export function useRecordatorioTocado(alTocar: (bloqueId: string) => void): void {
  const respuesta = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const { tipo, id } = respuesta?.notification.request.content.data ?? {};
    if (tipo !== 'bloque' || typeof id !== 'string') return;
    // Sin esto, volver a abrir la app repetiría el toque.
    Notifications.clearLastNotificationResponse();
    alTocar(id);
    // Solo cuenta un toque nuevo, no que la pantalla se vuelva a dibujar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [respuesta]);
}
