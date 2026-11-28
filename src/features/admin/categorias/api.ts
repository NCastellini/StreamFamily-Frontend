import { http } from '@/shared/api/httpClient';
import type { Categoria, CategoriaInput, CategoriaListParams } from './types';

export const categoriasApi = {
  list: (params: CategoriaListParams = {}, signal?: AbortSignal) =>
    http.get<Categoria[]>('/categorias', params, { signal }),
  getById: (id: number, signal?: AbortSignal) =>
    http.get<Categoria>(`/categorias/${id}`, undefined, { signal }),
  create: (input: CategoriaInput) => http.post<Categoria>('/categorias', input),
  update: (id: number, input: CategoriaInput) => http.put<Categoria>(`/categorias/${id}`, input),
  remove: (id: number) => http.delete<Categoria>(`/categorias/${id}`),
};
