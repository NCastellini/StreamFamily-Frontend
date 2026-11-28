import { Badge } from '@mantine/core';
import type { MedioPago, Suscripcion } from '@/features/suscripciones/types';
import type { Column } from '@/shared/components';
import { formatDate, formatMoney } from '@/shared/utils/format';
import { colorEstadoPago, labelEstadoPago, nombreSuscripcion } from './format';
import type { Pago } from './types';

/** Columnas de la tabla y del export. Las etiquetas salen de las suscripciones y medios de pago. */
export function pagoColumns(suscripciones: Suscripcion[], mediosPago: MedioPago[]): Column<Pago>[] {
  const suscripcion = (id: number) => {
    const s = suscripciones.find((x) => x.id === id);
    return s ? nombreSuscripcion(s) : `#${id}`;
  };
  const medioPago = (id: number) => mediosPago.find((m) => m.id === id)?.nombre ?? `#${id}`;

  return [
    { key: 'fecha', header: 'Fecha', sortable: true, value: (p) => formatDate(p.fecha) },
    { key: 'suscripcionId', header: 'Suscripción', value: (p) => suscripcion(p.suscripcionId) },
    {
      key: 'monto',
      header: 'Monto',
      sortable: true,
      align: 'right',
      value: (p) => formatMoney(p.monto, p.moneda),
    },
    { key: 'medioPagoId', header: 'Medio de pago', value: (p) => medioPago(p.medioPagoId) },
    {
      key: 'estado',
      header: 'Estado',
      sortable: true,
      value: (p) => labelEstadoPago(p.estado),
      render: (p) => (
        <Badge color={colorEstadoPago(p.estado)} variant="light">
          {labelEstadoPago(p.estado)}
        </Badge>
      ),
    },
  ];
}
