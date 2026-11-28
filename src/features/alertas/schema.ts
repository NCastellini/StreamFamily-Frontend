import { z } from 'zod';

// Igual que el back: fecha real en UTC (rechaza, por ejemplo, 2026-02-30).
const esFechaValida = (v: string) => {
  const d = new Date(`${v}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

/** Mismas reglas que valida el back en /alertas. */
export const alertaSchema = z.object({
  suscripcionId: z
    .string({ error: 'Elegí una suscripción' })
    .trim()
    .regex(/^\d+$/, 'Elegí una suscripción')
    .transform(Number)
    .pipe(z.number().int().positive('Elegí una suscripción')),
  diasAnticipacion: z
    .number({ error: 'Ingresá los días de anticipación' })
    .int('Los días deben ser un número entero')
    .min(1, 'Mínimo 1 día')
    .max(30, 'Máximo 30 días'),
  fechaAviso: z
    .string({ error: 'Elegí la fecha de aviso' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Elegí la fecha de aviso')
    .refine(esFechaValida, 'La fecha de aviso no es válida'),
  estado: z.enum(['activa', 'descartada'], { error: 'Elegí el estado' }),
});
