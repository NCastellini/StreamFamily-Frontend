import type { Usuario } from '@/features/admin/usuarios/types';

export type MonedaReferencia = 'ARS' | 'USD';
export type Perfil = Usuario & { monedaReferencia: MonedaReferencia };
export type PerfilInput = Pick<Perfil, 'nombre' | 'apellido' | 'email' | 'monedaReferencia'>;
