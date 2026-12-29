import { router } from 'expo-router';

/** Al siguiente paso del primer uso, o a Hoy si era el último. */
export function irAPaso(paso: 'areas' | 'gimnasio' | 'horario' | 'avisos' | null): void {
  if (paso) router.push(`/primer-uso/${paso}`);
  else router.dismissTo('/');
}
