import { http } from '@/shared/api/httpClient';
import type { ListParams } from '@/shared/types/list.types';
import type { CreatePagoDto, Pago, PagoFilters, UpdatePagoDto } from './types';

export const pagosApi = {
  list: (params: ListParams<PagoFilters>, signal?: AbortSignal) =>
    http.get<Pago[]>('/pagos', params, { signal }),
  getById: (id: number, signal?: AbortSignal) =>
    http.get<Pago>(`/pagos/${id}`, undefined, { signal }),
  create: (input: CreatePagoDto) => http.post<Pago>('/pagos', input),
  update: (id: number, input: UpdatePagoDto) => http.patch<Pago>(`/pagos/${id}`, input),
  remove: (id: number) => http.delete<Pago>(`/pagos/${id}`),
};
