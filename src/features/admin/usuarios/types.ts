import type { ListParams } from '@/shared/types/list.types';

export type RolUsuario = 'admin' | 'cliente';
export type EstadoUsuario = 'activo' | 'bloqueado' | 'inactivo';

export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  username: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  creadoEn: string;
}

export type UsuarioFilters = {
  rol?: RolUsuario;
  estado?: EstadoUsuario;
};

export type UsuarioListParams = ListParams<UsuarioFilters>;

export type UsuarioPerfilInput = Pick<
  Usuario,
  'nombre' | 'apellido' | 'email' | 'username' | 'rol'
>;

export type CrearUsuarioInput = UsuarioPerfilInput & {
  password: string;
};
