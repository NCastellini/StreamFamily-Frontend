import { z } from 'zod';

export const categoriaSchema = z.object({
  nombre: z.string().trim().min(1, 'Ingresá un nombre para la categoría'),
  descripcion: z.string().trim(),
});
