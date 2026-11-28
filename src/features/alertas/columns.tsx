import { Badge } from '@mantine/core';
import type { Suscripcion } from '@/features/suscripciones/types';
import type { Column } from '@/shared/components';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { colorEstadoAlerta, labelEstadoAlerta, nombreSuscripcion } from './format';
import type { Alerta } from './types';

export function alertaColumns(suscripciones: Suscripcion[]): Column<Alerta>[] {
  const etiqueta = (id: number) => {
    const s = suscripciones.find((x) => x.id === id);
    return s ? nombreSuscripcion(s) : `#${id}`;
  };

  return [
    {
      key: 'suscripcionId',
      header: 'Suscripción',
      value: (a) => etiqueta(a.suscripcionId),
    },
    {
      key: 'diasAnticipacion',
      header: 'Días de anticipación',
      sortable: true,
      align: 'right',
      value: (a) => a.diasAnticipacion,
    },
    {
      key: 'fechaAviso',
      header: 'Fecha de aviso',
      sortable: true,
      value: (a) => formatDate(a.fechaAviso),
    },
    { key: 'canal', header: 'Canal', value: () => 'Email' },
    {
      key: 'estado',
      header: 'Estado',
      sortable: true,
      value: (a) => labelEstadoAlerta(a.estado),
      render: (a) => (
        <Badge color={colorEstadoAlerta(a.estado)} variant="light">
          {labelEstadoAlerta(a.estado)}
        </Badge>
      ),
    },
    {
      key: 'creadaEn',
      header: 'Creada',
      sortable: true,
      value: (a) => formatDateTime(a.creadaEn),
    },
  ];
}
