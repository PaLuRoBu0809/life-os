import { z } from 'zod';

import { LARGO_CODIGO, limpiarCodigo, type Cuenta } from '../domain/cuenta';
import { cambiarEstado, useEstadoDeCuenta } from './estado';
import type { AlmacenDeCuenta, DatosDeCuenta, Resultado, ServicioDeCuenta } from './puertos';

type Puertos = {
  readonly servicio: ServicioDeCuenta;
  readonly almacen: AlmacenDeCuenta;
  readonly datos: DatosDeCuenta;
};

const Correo = z.string().trim().toLowerCase().pipe(z.email());
const Codigo = z.string().transform(limpiarCodigo).pipe(z.string().length(LARGO_CODIGO));

let puertos: Puertos | null = null;

function usarPuertos(): Puertos {
  if (!puertos) throw new Error('Falta llamar a iniciarCuenta al abrir la app.');
  return puertos;
}

async function entrar(cuenta: Cuenta): Promise<void> {
  await usarPuertos().datos.usar(cuenta.id);
  await usarPuertos().almacen.guardar({ tipo: 'con_cuenta', cuenta });
  cambiarEstado({ tipo: 'con_cuenta', cuenta });
}

async function salir(): Promise<void> {
  await usarPuertos().almacen.borrar();
  cambiarEstado({ tipo: 'sin_decidir' });
  await usarPuertos().datos.cerrar();
}

/** Al abrir la app. Lee solo el teléfono: no espera a la red (ADR 0017). */
export async function iniciarCuenta(nuevos: Puertos): Promise<void> {
  puertos = nuevos;
  // Si lo guardado no se puede leer, se vuelve a preguntar en vez de quedarse cargando.
  const recuerdo = await nuevos.almacen.leer().catch(() => null);
  if (recuerdo) await nuevos.datos.usar(recuerdo.tipo === 'con_cuenta' ? recuerdo.cuenta.id : null);
  cambiarEstado(recuerdo ?? { tipo: 'sin_decidir' });
  nuevos.servicio.alTerminarSesion(() => {
    if (useEstadoDeCuenta.getState().tipo === 'con_cuenta') void salir();
  });
}

export async function entrarConGoogle(): Promise<Resultado<Cuenta | null>> {
  const resultado = await usarPuertos().servicio.entrarConGoogle();
  if (resultado.ok && resultado.valor) await entrar(resultado.valor);
  return resultado;
}

/** Devuelve el correo ya limpio, que es el que hay que usar al confirmar. */
export async function pedirCodigo(texto: string): Promise<Resultado<string>> {
  const correo = Correo.safeParse(texto);
  if (!correo.success) return { ok: false, falla: 'correo_invalido' };
  const enviado = await usarPuertos().servicio.enviarCodigo(correo.data);
  return enviado.ok ? { ok: true, valor: correo.data } : enviado;
}

export async function confirmarCodigo(correo: string, texto: string): Promise<Resultado<Cuenta>> {
  const codigo = Codigo.safeParse(texto);
  if (!codigo.success) return { ok: false, falla: 'codigo_invalido' };
  const resultado = await usarPuertos().servicio.confirmarCodigo(correo, codigo.data);
  if (resultado.ok) await entrar(resultado.valor);
  return resultado;
}

export async function usarSinCuenta(): Promise<void> {
  await usarPuertos().datos.usar(null);
  await usarPuertos().almacen.guardar({ tipo: 'sin_cuenta' });
  cambiarEstado({ tipo: 'sin_cuenta' });
}

export async function cerrarSesion(): Promise<void> {
  await usarPuertos().servicio.cerrarSesion();
  await salir();
}
