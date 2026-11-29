import { http } from '@/shared/api/httpClient';
import type { GastoCategoria, Resumen } from './types';

/**
 * Próximas renovaciones (GET /dashboard/renovaciones) se muestran con el widget
 * ProximasAlertas de la feature alertas, como pide el plan.
 */

export const dashboardApi = {
  resumen: (signal?: AbortSignal) => http.get<Resumen>('/dashboard/resumen', undefined, { signal }),
  categorias: (signal?: AbortSignal) =>
    http.get<GastoCategoria[]>('/dashboard/categorias', undefined, { signal }),
};
