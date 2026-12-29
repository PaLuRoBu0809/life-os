import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import type { Descanso } from '../application/puertos';

export const TIPO_DESCANSO = 'descanso';

/** La que se queda mientras dura. */
const EN_CURSO = 'descanso-en-curso';
/** La que vibra al cumplirse. */
const CUMPLIDO = 'descanso-cumplido';
const CANAL_EN_CURSO = 'sesion';
const CANAL_CUMPLIDO = 'descanso';
const VIBRAR_UNA_VEZ = [0, 500];

async function prepararCanales(): Promise<void> {
  await Notifications.setNotificationChannelAsync(CANAL_EN_CURSO, {
    name: 'Entreno en curso',
    description: 'Muestra desde cuándo descansas. No suena ni vibra.',
    importance: AndroidImportance.LOW,
    sound: null,
  });
  await Notifications.setNotificationChannelAsync(CANAL_CUMPLIDO, {
    name: 'Fin del descanso',
    description: 'Vibra una vez al llegar a tu descanso objetivo. No suena.',
    importance: AndroidImportance.HIGH,
    sound: null,
    enableVibrate: true,
    vibrationPattern: VIBRAR_UNA_VEZ,
  });
}

export async function quitarDescanso(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(CUMPLIDO);
  await Notifications.dismissNotificationAsync(CUMPLIDO);
  await Notifications.dismissNotificationAsync(EN_CURSO);
}

export async function mostrarDescanso(descanso: Descanso): Promise<void> {
  const { bloqueId, titulo, texto, alCumplir } = descanso;
  await prepararCanales();
  await quitarDescanso();
  const data = { tipo: TIPO_DESCANSO, id: bloqueId };
  await Notifications.scheduleNotificationAsync({
    identifier: EN_CURSO,
    content: { title: titulo, body: texto, data, sticky: true, autoDismiss: false },
    trigger: { channelId: CANAL_EN_CURSO },
  });
  if (!alCumplir) return;
  await Notifications.scheduleNotificationAsync({
    identifier: CUMPLIDO,
    content: { title: 'Descanso cumplido', body: alCumplir.texto, data },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: alCumplir.momento,
      channelId: CANAL_CUMPLIDO,
    },
  });
}
