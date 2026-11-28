import { Paper, Stack, Text, Title } from '@mantine/core';
import { formatMoney } from '@/shared/utils/format';
import type { ResumenGrupo } from '../types';

export function GastoMensual({ resumen }: { resumen: ResumenGrupo }) {
  return (
    <Paper component="section" aria-label="Gasto mensual" withBorder p="md">
      <Stack gap="xs">
        <Title order={2} size="h3">
          Gasto mensual
        </Title>
        {(['ARS', 'USD'] as const).map((moneda) => (
          <Text key={moneda}>{formatMoney(resumen.subtotalMensual[moneda], moneda)}</Text>
        ))}
        <Text>Suscripciones activas: {resumen.suscripcionesActivas}</Text>
      </Stack>
    </Paper>
  );
}
