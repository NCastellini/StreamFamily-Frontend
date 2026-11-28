import { http } from '@/shared/api/httpClient';
import type {
  CrearUsuarioInput,
  EstadoUsuario,
  Usuario,
  UsuarioListParams,
  UsuarioPerfilInput,
} from './types';

export const usuariosApi = {
  list: (params: UsuarioListParams = {}, signal?: AbortSignal) =>
    http.get<Usuario[]>('/usuarios', params, { signal }),
  create: (input: CrearUsuarioInput) => http.post<Usuario>('/usuarios', input),
  getById: (id: number, signal?: AbortSignal) =>
    http.get<Usuario>(`/usuarios/${id}`, undefined, { signal }),
  update: (id: number, input: UsuarioPerfilInput) => http.put<Usuario>(`/usuarios/${id}`, input),
  changeState: (id: number, estado: Exclude<EstadoUsuario, 'inactivo'>) =>
    http.patch<Usuario>(`/usuarios/${id}/estado`, { estado }),
  remove: (id: number) => http.delete<Usuario>(`/usuarios/${id}`),
};
