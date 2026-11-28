import { Paper, Stack, Text } from '@mantine/core';
import type { ReactNode } from 'react';
import type { Moneda } from '@/features/suscripciones/types';
import { formatMoney } from '@/shared/utils/format';

type GastoCardProps = {
  titulo: string;
  monto: number;
  moneda: Moneda;
  /** Texto chico debajo del importe. */
  detalle?: ReactNode;
};

/** Tarjeta con un importe ya convertido a la moneda de referencia. */
export function GastoCard({ titulo, monto, moneda, detalle }: GastoCardProps) {
  return (
    <Paper withBorder p="md" component="section" aria-label={titulo}>
      <Stack gap={4}>
        <Text size="sm" c="dimmed">
          {titulo}
        </Text>
        <Text fz={28} fw={700} style={{ whiteSpace: 'nowrap' }}>
          {formatMoney(monto, moneda)}
        </Text>
        {detalle && (
          <Text size="xs" c="dimmed">
            {detalle}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}
