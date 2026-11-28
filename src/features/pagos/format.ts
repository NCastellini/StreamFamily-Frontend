import { ESTADOS_PAGO } from './types';
import type { EstadoPago } from './types';

export const nombreSuscripcion = (s: { plataforma: string; plan: string }) =>
  `${s.plataforma} – ${s.plan}`;

export const labelEstadoPago = (e: EstadoPago) =>
  ESTADOS_PAGO.find((x) => x.value === e)?.label ?? e;

export const colorEstadoPago = (e: EstadoPago) =>
  ESTADOS_PAGO.find((x) => x.value === e)?.color ?? 'gray';
