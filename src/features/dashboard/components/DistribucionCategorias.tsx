import { DonutChart } from '@mantine/charts';
import '@mantine/charts/styles.css';
import { Group, Paper, Stack, Text, Title } from '@mantine/core';
import { EmptyState } from '@/shared/components';
import { formatMoney } from '@/shared/utils/format';
import type { GastoCategoria } from '../types';

type DistribucionCategoriasProps = {
  items: GastoCategoria[];
};

const formatPorcentaje = (n: number) =>
  `${n.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%`;

const COLORES = [
  'violet.6',
  'teal.6',
  'orange.6',
  'blue.6',
  'pink.6',
  'lime.6',
  'cyan.6',
  'grape.6',
  'yellow.6',
  'red.6',
];

/** Gasto por categoría: gráfico de torta con la lista al lado (el gráfico solo no es accesible). */
export function DistribucionCategorias({ items }: DistribucionCategoriasProps) {
  // Todos los ítems vienen en la misma moneda (la de referencia del usuario).
  const moneda = items[0]?.moneda ?? 'ARS';
  const datos = items
    .filter((i) => i.gastoMensual > 0)
    .map((i, indice) => ({
      name: i.categoria,
      value: i.gastoMensual,
      porcentaje: i.porcentaje,
      color: COLORES[indice % COLORES.length],
    }));

  return (
    <Paper withBorder p="md" component="section" aria-label="Gasto por categoría">
      <Stack gap="sm">
        <Title order={2} size="h4">
          Gasto por categoría
        </Title>
        {datos.length === 0 ? (
          <EmptyState message="Todavía no hay gastos para mostrar" />
        ) : (
          <Group align="center" justify="center" gap="xl">
            <DonutChart
              data={datos}
              withTooltip
              tooltipDataSource="segment"
              valueFormatter={(v) => formatMoney(v, moneda)}
              size={180}
              thickness={28}
            />
            <Stack gap="xs" miw={200}>
              {datos.map((d) => (
                <Group key={d.name} justify="space-between" gap="md" wrap="nowrap">
                  <Group gap="xs" wrap="nowrap">
                    <span
                      aria-hidden
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        background: `var(--mantine-color-${d.color.replace('.', '-')})`,
                      }}
                    />
                    <Text size="sm">{d.name}</Text>
                  </Group>
                  <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
                    {formatMoney(d.value, moneda)} · {formatPorcentaje(d.porcentaje)}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}
