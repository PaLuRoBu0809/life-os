import { useState } from 'react';
import { View } from 'react-native';

import { formatearHora, momentoDelDia } from '@/shared/fechas/momento';
import { Aviso, Boton, type TipoAviso } from '@/shared/ui';

import { probarRecordatorio } from '../application/acciones';
import type { MotivoDeBandeja } from '../domain/programar';

type Mensaje = { readonly tipo: TipoAviso; readonly titulo: string; readonly descripcion: string };

const EN_BANDEJA: Readonly<Record<MotivoDeBandeja, string>> = {
  silencio: 'Estás en tus horas de silencio.',
  limite: 'Ya sonaron todos los recordatorios de hoy.',
  sin_permiso: 'Las notificaciones de Life OS están apagadas en los ajustes de Android.',
};

async function probar(): Promise<Mensaje> {
  const ahora = new Date();
  try {
    const { suenan, aBandeja } = await probarRecordatorio(ahora);
    if (suenan[0]) {
      return {
        tipo: 'informacion',
        titulo: `Sonará a las ${formatearHora(momentoDelDia(ahora, suenan[0].minuto))}`,
        descripcion: 'Puedes salir de la app mientras tanto.',
      };
    }
    return {
      tipo: 'informacion',
      titulo: 'No va a sonar',
      descripcion: `${EN_BANDEJA[aBandeja[0]?.motivo ?? 'silencio']} El aviso quedó guardado en tu bandeja.`,
    };
  } catch {
    return {
      tipo: 'error',
      titulo: 'No pudimos programar el recordatorio',
      descripcion: 'Inténtalo de nuevo.',
    };
  }
}

/** Provisional: se quita cuando los bloques programen los suyos (E14). */
export function ProbarRecordatorio() {
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);
  return (
    <View className="gap-3">
      <Boton
        tipo="contorno"
        texto="Probar un recordatorio"
        alTocar={() => void probar().then(setMensaje)}
      />
      {mensaje && <Aviso {...mensaje} />}
    </View>
  );
}
