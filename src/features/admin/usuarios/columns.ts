import type { Column } from '@/shared/components';
import { formatDate } from '@/shared/utils/format';
import type { Usuario } from './types';

export const usuarioColumns: Column<Usuario>[] = [
  { key: 'id', header: 'ID', sortable: true, value: (usuario) => usuario.id },
  { key: 'nombre', header: 'Nombre', sortable: true, value: (usuario) => usuario.nombre },
  { key: 'apellido', header: 'Apellido', sortable: true, value: (usuario) => usuario.apellido },
  { key: 'email', header: 'Email', sortable: true, value: (usuario) => usuario.email },
  { key: 'username', header: 'Usuario', sortable: true, value: (usuario) => usuario.username },
  { key: 'rol', header: 'Rol', sortable: true, value: (usuario) => usuario.rol },
  { key: 'estado', header: 'Estado', sortable: true, value: (usuario) => usuario.estado },
  {
    key: 'creadoEn',
    header: 'Fecha de alta',
    sortable: true,
    value: (usuario) => formatDate(usuario.creadoEn),
  },
];
