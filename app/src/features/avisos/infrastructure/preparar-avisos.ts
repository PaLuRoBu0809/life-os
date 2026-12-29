import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import { iniciarAvisos } from '../application/acciones';

const CANAL = 'recordatorios';
/** Sin `:` ni `-`: la librería no los admite en una categoría. */
const CATEGORIA = 'recordatorio';

/** Android no pregunta por el permiso hasta que existe un canal. */
async function prepararCanal(): Promise<void> {
  await Notifications.setNotificationChannelAsync(CANAL, {
    name: 'Recordatorios',
    description: 'Avisan justo antes de lo que toca.',
    importance: AndroidImportance.HIGH,
  });
  await Notifications.setNotificationCategoryAsync(CATEGORIA, [
    { identifier: 'abrir', buttonTitle: 'Abrir', options: { opensAppToForeground: true } },
  ]);
}

/** Conecta los recordatorios con el teléfono. Se llama una vez, al abrir la app. */
export function prepararAvisos(): void {
  // Con la app abierta también suenan: sin esto Android los descarta.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  iniciarAvisos({
    pedirPermiso: async () => {
      await prepararCanal();
      const actual = await Notifications.getPermissionsAsync();
      if (actual.granted || !actual.canAskAgain) return actual.granted;
      return (await Notifications.requestPermissionsAsync()).granted;
    },
    reemplazar: async (notificaciones) => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const { id, titulo, texto, momento } of notificaciones) {
        await Notifications.scheduleNotificationAsync({
          identifier: id,
          content: { title: titulo, body: texto, sound: true, categoryIdentifier: CATEGORIA },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: momento,
            channelId: CANAL,
          },
        });
      }
    },
  });
}
