import { http } from '@/shared/api/httpClient';
import type { ListParams } from '@/shared/types/list.types';
import type { CandidatoMiembro, Grupo, GrupoInput, ResumenGrupo } from './types';

export const gruposApi = {
  list: (params: ListParams, signal?: AbortSignal) =>
    http.get<Grupo[]>('/grupos', params, { signal }),
  getById: (id: number, signal?: AbortSignal) =>
    http.get<Grupo>(`/grupos/${id}`, undefined, { signal }),
  resumen: (id: number, signal?: AbortSignal) =>
    http.get<ResumenGrupo>(`/grupos/${id}/resumen`, undefined, { signal }),
  create: (input: GrupoInput) => http.post<Grupo>('/grupos', input),
  update: (id: number, input: Partial<GrupoInput>) => http.patch<Grupo>(`/grupos/${id}`, input),
  remove: (id: number) => http.delete<Grupo>(`/grupos/${id}`),
  candidatoMiembro: (id: number, usuarioId: number, signal?: AbortSignal) =>
    http.get<CandidatoMiembro>(`/grupos/${id}/miembros/candidatos/${usuarioId}`, undefined, {
      signal,
    }),
  addMember: (id: number, usuarioId: number) =>
    http.post<Grupo>(`/grupos/${id}/miembros`, { usuarioId }),
  removeMember: (id: number, usuarioId: number) =>
    http.delete<Grupo>(`/grupos/${id}/miembros/${usuarioId}`),
};
