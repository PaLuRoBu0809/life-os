import { useState, type ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatearMomento } from '@/shared/fechas/momento';
import { Boton, Dialogo, Encabezado, PorSubir, Tarjeta, Texto } from '@/shared/ui';

import { cerrarSesion } from '../application/acciones';
import { useRespaldo } from '../application/consultas';
import { saludar, type EstadoDeCuenta } from '../domain/cuenta';

type Props = {
  readonly estado: Extract<EstadoDeCuenta, { tipo: 'sin_cuenta' | 'con_cuenta' }>;
  /** El del perfil guardado en el teléfono; si falta, el de la cuenta. */
  readonly nombre: string | null;
  readonly alCrearCuenta: () => void;
  readonly alEditarPerfil: () => void;
  readonly alVolver: () => void;
  /** Lo que ponen otras secciones. */
  readonly children?: ReactNode;
};

/** Lo que abre el botón de perfil de Hoy. Notas, Metas y Ajustes se suman en sus etapas. Mockup: JdSinCuenta. */
export function MenuDePerfil({
  estado,
  nombre,
  alCrearCuenta,
  alEditarPerfil,
  alVolver,
  children,
}: Props) {
  const { pendientes, ultimo } = useRespaldo();
  const [preguntando, setPreguntando] = useState(false);
  const cuenta = estado.tipo === 'con_cuenta' ? estado.cuenta : null;

  const confirmarSalida = () => {
    setPreguntando(false);
    void cerrarSesion();
  };

  return (
    <SafeAreaView className="flex-1 bg-fondo">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <Encabezado titulo={saludar(nombre ?? cuenta?.nombre ?? null)} alVolver={alVolver} />
        {cuenta ? (
          <Tarjeta className="gap-1">
            <Texto peso="negrita">Tu cuenta</Texto>
            <Texto variante="secundario">{cuenta.correo ?? 'Entraste con Google.'}</Texto>
            <Texto variante="secundario">
              {ultimo
                ? `Último respaldo: ${formatearMomento(ultimo, new Date())}`
                : 'Los cambios se suben solos cuando hay internet.'}
            </Texto>
            <PorSubir cantidad={pendientes} />
          </Tarjeta>
        ) : (
          <Tarjeta>
            <Texto peso="negrita">Solo en este teléfono</Texto>
            <Texto variante="secundario">
              No hay respaldo. Si pierdes o cambias el teléfono, pierdes tus datos.
            </Texto>
          </Tarjeta>
        )}
        <Boton tipo="contorno" texto="Editar mi nombre" alTocar={alEditarPerfil} />
        {cuenta ? (
          <Boton tipo="secundario" texto="Cerrar sesión" alTocar={() => setPreguntando(true)} />
        ) : (
          <Boton texto="Crear mi cuenta" alTocar={alCrearCuenta} />
        )}
        {children}
      </ScrollView>
      <Dialogo
        visible={preguntando}
        titulo="¿Cerrar sesión?"
        descripcion="Puedes volver a entrar cuando quieras con la misma cuenta."
        textoAccion="Cerrar sesión"
        alConfirmar={confirmarSalida}
        alCancelar={() => setPreguntando(false)}
      />
    </SafeAreaView>
  );
}
