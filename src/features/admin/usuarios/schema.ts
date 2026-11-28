import { z } from 'zod';

export const usuarioPerfilSchema = z.object({
  nombre: z.string().trim().min(1, 'Ingresá un nombre'),
  apellido: z.string().trim().min(1, 'Ingresá un apellido'),
  email: z
    .string()
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Ingresá un email válido'),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9._-]{3,50}$/,
      'Usá entre 3 y 50 letras, números, puntos, guiones o guiones bajos',
    ),
  rol: z.enum(['admin', 'cliente']),
});

export const crearUsuarioSchema = usuarioPerfilSchema.extend({
  password: z
    .string()
    .refine(
      (value) => value.trim().length >= 8,
      'Usá al menos 8 caracteres sin contar los espacios de los extremos',
    )
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      'La contraseña supera el máximo de 72 bytes',
    ),
});
