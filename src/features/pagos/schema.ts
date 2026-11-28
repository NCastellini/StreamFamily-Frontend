import { z } from 'zod';

// Fecha real en UTC (rechaza, por ejemplo, 2026-02-30).
const esFechaValida = (v: string) => {
  const d = new Date(`${v}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

const idDeSelect = (mensaje: string) =>
  z
    .string({ error: mensaje })
    .trim()
    .regex(/^\d+$/, mensaje)
    .transform(Number)
    .pipe(z.number().int().positive(mensaje));

/** Esquema del formulario de pagos. */
export const pagoSchema = z.object({
  suscripcionId: idDeSelect('Elegí una suscripción'),
  monto: z
    .number({ error: 'Ingresá el monto' })
    .positive('El monto debe ser mayor a 0')
    .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, 'Máximo 2 decimales'),
  moneda: z.enum(['ARS', 'USD'], { error: 'Elegí la moneda' }),
  fecha: z
    .string({ error: 'Elegí la fecha de pago' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Elegí la fecha de pago')
    .refine(esFechaValida, 'La fecha de pago no es válida'),
  medioPagoId: idDeSelect('Elegí un medio de pago'),
  estado: z.enum(['pagado', 'pendiente'], { error: 'Elegí el estado' }),
});
