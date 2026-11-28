import { http } from '@/shared/api/httpClient';
import type { Categoria, CategoriaListParams } from './types';

export const categoriasApi = {
  list: (params: CategoriaListParams = {}, signal?: AbortSignal) =>
    http.get<Categoria[]>('/categorias', params, { signal }),
  getById: (id: number, signal?: AbortSignal) =>
    http.get<Categoria>(`/categorias/${id}`, undefined, { signal }),
};
