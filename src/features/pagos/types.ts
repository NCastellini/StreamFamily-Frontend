import type { Moneda } from '@/features/suscripciones/types';

export type EstadoPago = 'pagado' | 'pendiente';

export interface Pago {
  id: number;
  suscripcionId: number;
  fecha: string; // ISO: 'YYYY-MM-DD'
  monto: number;
  moneda: Moneda;
  medioPagoId: number;
  estado: EstadoPago;
}

export type CreatePagoDto = Omit<Pago, 'id'>;
export type UpdatePagoDto = Partial<CreatePagoDto>;

// Query del listado: en la URL todo viaja como texto.
export type PagoFilters = {
  suscripcionId?: string;
  desde?: string;
  hasta?: string;
  estado?: string;
};

export const ESTADOS_PAGO: { value: EstadoPago; label: string; color: string }[] = [
  { value: 'pagado', label: 'Pagado', color: 'green' },
  { value: 'pendiente', label: 'Pendiente', color: 'yellow' },
];
