import type { Moneda } from '@/features/suscripciones/types';

// GET /dashboard/resumen. Los importes vienen convertidos a `monedaReferencia`.
export interface Resumen {
  monedaReferencia: Moneda;
  cotizacionUsdArs: number;
  gastoMensual: number;
  gastoAnual: number;
  suscripcionesActivas: number;
}

// Cada ítem de GET /dashboard/categorias (gasto mensual en `monedaReferencia`).
export interface GastoCategoria {
  categoriaId: number;
  categoria: string;
  moneda: Moneda;
  gastoMensual: number;
  porcentaje: number;
}
