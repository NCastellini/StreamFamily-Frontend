import { z } from 'zod';

export const perfilSchema = z.object({
  nombre: z.string().trim().min(1, 'Ingresá un nombre'),
  apellido: z.string().trim().min(1, 'Ingresá un apellido'),
  email: z
    .string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Ingresá un email válido'),
  monedaReferencia: z.enum(['ARS', 'USD']),
});
