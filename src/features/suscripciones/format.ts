import { ESTADOS, FRECUENCIAS, TIPOS_MEDIO_PAGO } from './types';
import type { EstadoSuscripcion, Frecuencia, TipoMedioPago } from './types';

export const labelFrecuencia = (f: Frecuencia) =>
  FRECUENCIAS.find((x) => x.value === f)?.label ?? f;

export const labelEstado = (e: EstadoSuscripcion) => ESTADOS.find((x) => x.value === e)?.label ?? e;

export const colorEstado = (e: EstadoSuscripcion) =>
  ESTADOS.find((x) => x.value === e)?.color ?? 'gray';

export const labelTipoMedioPago = (t: TipoMedioPago) =>
  TIPOS_MEDIO_PAGO.find((x) => x.value === t)?.label ?? t;
