import { http } from '@/shared/api/httpClient';
import type { ListParams } from '@/shared/types/list.types';
import type {
  Alerta,
  AlertaFilters,
  AlertaInput,
  ComprobanteEnvio,
  ProximoVencimiento,
} from './types';

export const alertasApi = {
  list: (params: ListParams<AlertaFilters>, signal?: AbortSignal) =>
    http.get<Alerta[]>('/alertas', params, { signal }),
  getById: (id: number, signal?: AbortSignal) =>
    http.get<Alerta>(`/alertas/${id}`, undefined, { signal }),
  create: (input: AlertaInput) => http.post<Alerta>('/alertas', input),
  update: (id: number, input: Partial<AlertaInput>) => http.patch<Alerta>(`/alertas/${id}`, input),
  remove: (id: number) => http.delete<Alerta>(`/alertas/${id}`),
  enviar: (id: number) => http.post<ComprobanteEnvio>(`/alertas/${id}/enviar`),
  proximas: (dias = 7, signal?: AbortSignal) =>
    http.get<ProximoVencimiento[]>('/alertas/proximas', { dias }, { signal }),
};
