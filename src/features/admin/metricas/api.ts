import { http } from '@/shared/api/httpClient';
import type { Metricas } from './types';

export const metricasApi = {
  get: (signal?: AbortSignal) => http.get<Metricas>('/admin/metricas', undefined, { signal }),
};
