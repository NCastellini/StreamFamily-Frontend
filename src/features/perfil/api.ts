import { http } from '@/shared/api/httpClient';
import type { Perfil, PerfilInput } from './types';

export const perfilApi = {
  get: (signal?: AbortSignal) => http.get<Perfil>('/usuarios/me', undefined, { signal }),
  update: (input: PerfilInput) => http.patch<Perfil>('/usuarios/me', input),
  simularCambioPassword: () => http.post<null>('/usuarios/me/cambio-password-simulado'),
};
