import { http } from '@/shared/api/httpClient';
import type { CrearUsuarioInput, Usuario, UsuarioListParams } from './types';

export const usuariosApi = {
  list: (params: UsuarioListParams = {}, signal?: AbortSignal) =>
    http.get<Usuario[]>('/usuarios', params, { signal }),
  create: (input: CrearUsuarioInput) => http.post<Usuario>('/usuarios', input),
};
