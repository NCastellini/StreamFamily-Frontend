import dayjs from 'dayjs';

export type Moneda = 'ARS' | 'USD';

const LOCALE = 'es-AR';
const FORMATO_FECHA = 'DD/MM/YYYY';
const FORMATO_FECHA_HORA = 'DD/MM/YYYY HH:mm';
const SIN_VALOR = '—';

const formatosMoneda: Record<Moneda, Intl.NumberFormat> = {
  ARS: new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'ARS' }),
  USD: new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'USD' }),
};

// Importe con símbolo y separadores `es-AR`. Siempre con 2 decimales.

export function formatMoney(amount: number, currency: Moneda): string {
  return formatosMoneda[currency].format(amount);
}

function formatear(value: string | Date | null | undefined, formato: string): string {
  if (value === null || value === undefined || value === '') return SIN_VALOR;
  const fecha = dayjs(value);
  return fecha.isValid() ? fecha.format(formato) : SIN_VALOR;
}

// Fecha como `DD/MM/YYYY`. Devuelve `—` si no hay valor o no es una fecha válida.
export function formatDate(value: string | Date | null | undefined): string {
  return formatear(value, FORMATO_FECHA);
}

// Fecha y hora como `DD/MM/YYYY HH:mm`. Devuelve `—` si no hay valor o no es válida.
export function formatDateTime(value: string | Date | null | undefined): string {
  return formatear(value, FORMATO_FECHA_HORA);
}
