import dayjs from 'dayjs';
import type { Frecuencia } from '@/features/suscripciones/types';

const FORMATO = 'YYYY-MM-DD';

const MESES_POR_FRECUENCIA: Record<Frecuencia, number> = { mensual: 1, trimestral: 3, anual: 12 };

export const hoyLocal = () => dayjs().format(FORMATO);

/** Primer cobro >= hoy, igual que proximoCobro del back. */
export function proximoCobro(fechaCobro: string, frecuencia: Frecuencia, hoy: string): string {
  if (fechaCobro >= hoy) return fechaCobro;

  const meses = MESES_POR_FRECUENCIA[frecuencia];
  const base = dayjs(fechaCobro);
  // Siempre desde la fecha original para que el día no se corra (31/01 → 28/02 → 31/03).
  let periodos = Math.max(1, Math.floor(dayjs(hoy).diff(base, 'month') / meses));
  let candidato = base.add(periodos * meses, 'month').format(FORMATO);
  while (candidato < hoy) {
    periodos += 1;
    candidato = base.add(periodos * meses, 'month').format(FORMATO);
  }
  return candidato;
}

export function fechaAvisoSugerida(proximoCobro: string, dias: number): string {
  return dayjs(proximoCobro).subtract(dias, 'day').format(FORMATO);
}

/** Días de `desde` a `hasta` (negativo si `hasta` es anterior). */
export function diasEntre(desde: string, hasta: string): number {
  return dayjs(hasta).diff(dayjs(desde), 'day');
}

// Valor de un DatePicker → 'YYYY-MM-DD' para la query del back.
export const aFechaApi = (v: string | null) => (v ? dayjs(v).format(FORMATO) : undefined);
