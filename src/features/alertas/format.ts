import { ESTADOS_ALERTA } from './types';
import type { EstadoAlerta } from './types';

export const labelEstadoAlerta = (e: EstadoAlerta) =>
  ESTADOS_ALERTA.find((x) => x.value === e)?.label ?? e;

export const colorEstadoAlerta = (e: EstadoAlerta) =>
  ESTADOS_ALERTA.find((x) => x.value === e)?.color ?? 'gray';

export const nombreSuscripcion = (s: { plataforma: string; plan: string }) =>
  `${s.plataforma} – ${s.plan}`;
