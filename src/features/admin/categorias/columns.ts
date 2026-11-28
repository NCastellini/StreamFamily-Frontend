import type { Column } from '@/shared/components';
import type { Categoria } from './types';

export const categoriaColumns: Column<Categoria>[] = [
  { key: 'id', header: 'ID', sortable: true, value: (categoria) => categoria.id },
  { key: 'nombre', header: 'Nombre', sortable: true, value: (categoria) => categoria.nombre },
  {
    key: 'descripcion',
    header: 'Descripción',
    sortable: true,
    value: (categoria) => categoria.descripcion,
  },
];
