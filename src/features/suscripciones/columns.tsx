import { Badge, Text } from '@mantine/core';
import type { Column } from '@/shared/components';
import { formatDate, formatMoney } from '@/shared/utils/format';
import { colorEstado, labelEstado, labelFrecuencia } from './format';
import type { Categoria, Suscripcion } from './types';

export function suscripcionColumns(categorias: Categoria[]): Column<Suscripcion>[] {
  const nombreCategoria = (id: number) => categorias.find((c) => c.id === id)?.nombre ?? `#${id}`;

  return [
    { key: 'plataforma', header: 'Plataforma', sortable: true, value: (s) => s.plataforma },
    { key: 'plan', header: 'Plan', sortable: true, value: (s) => s.plan },
    {
      key: 'costo',
      header: 'Costo',
      sortable: true,
      align: 'right',
      value: (s) => formatMoney(s.costo, s.moneda),
      render: (s) => (
        <Text span size="sm" style={{ whiteSpace: 'nowrap' }}>
          {formatMoney(s.costo, s.moneda)}
        </Text>
      ),
    },
    {
      key: 'frecuencia',
      header: 'Frecuencia',
      sortable: true,
      value: (s) => labelFrecuencia(s.frecuencia),
    },
    { key: 'categoriaId', header: 'Categoría', value: (s) => nombreCategoria(s.categoriaId) },
    {
      key: 'fechaCobro',
      header: 'Fecha de cobro',
      sortable: true,
      value: (s) => formatDate(s.fechaCobro),
    },
    {
      key: 'estado',
      header: 'Estado',
      sortable: true,
      value: (s) => labelEstado(s.estado),
      render: (s) => (
        <Badge color={colorEstado(s.estado)} variant="light">
          {labelEstado(s.estado)}
        </Badge>
      ),
    },
  ];
}
