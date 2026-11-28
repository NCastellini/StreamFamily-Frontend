import type { Frecuencia, Moneda } from '@/features/suscripciones/types';

export type EstadoAlerta = 'activa' | 'descartada';
export type CanalAlerta = 'email';

export interface Alerta {
  id: number;
  suscripcionId: number;
  usuarioId: number;
  diasAnticipacion: number;
  fechaAviso: string;
  canal: CanalAlerta;
  estado: EstadoAlerta;
  creadaEn: string;
}

export type AlertaInput = Omit<Alerta, 'id' | 'creadaEn'>;

// Lo que carga el formulario; usuarioId y canal los completa la página.
export type AlertaFormValues = Omit<AlertaInput, 'usuarioId' | 'canal'>;

export type AlertaFilters = {
  estado?: string;
  suscripcionId?: string;
  desde?: string;
  hasta?: string;
};

export interface ComprobanteEnvio {
  alertaId: number;
  canal: CanalAlerta;
  destinatario: string;
  suscripcionId: number;
  fechaAviso: string;
  enviadoEn: string;
}

export interface ProximoVencimiento {
  suscripcionId: number;
  plataforma: string;
  plan: string;
  costo: number;
  moneda: Moneda;
  frecuencia: Frecuencia;
  proximoCobro: string;
  diasRestantes: number;
  tieneAlertaActiva: boolean;
}

export const ESTADOS_ALERTA: { value: EstadoAlerta; label: string; color: string }[] = [
  { value: 'activa', label: 'Activa', color: 'green' },
  { value: 'descartada', label: 'Descartada', color: 'gray' },
];
