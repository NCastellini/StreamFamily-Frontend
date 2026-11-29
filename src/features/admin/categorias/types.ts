import type { ListParams } from '@/shared/types/list.types';

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
}

export type CategoriaListParams = ListParams;

export type CategoriaInput = Pick<Categoria, 'nombre' | 'descripcion'>;
