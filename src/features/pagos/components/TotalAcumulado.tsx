import { Group, Paper, Text } from '@mantine/core';
import { ErrorMessage } from '@/shared/components';
import { formatMoney } from '@/shared/utils/format';
import { MONEDAS } from '@/features/suscripciones/types';
import type { TotalAcumulado as Total } from '../useTotalAcumulado';

type TotalAcumuladoProps = {
  resultado: Total | null;
  cargando: boolean;
  error: string;
  onRetry: () => void;
};

/** Total acumulado de los pagos que cumplen el filtro aplicado, separado por moneda. */
export function TotalAcumulado({ resultado, cargando, error, onRetry }: TotalAcumuladoProps) {
  if (error) return <ErrorMessage msg={error} onRetry={onRetry} />;

  return (
    <Paper withBorder p="md" aria-label="Total acumulado" aria-busy={cargando}>
      <Group justify="space-between" align="baseline" gap="md">
        <Text fw={500}>
          Total acumulado
          {resultado && (
            <Text span c="dimmed" size="sm">
              {' '}
              ({resultado.cantidad} {resultado.cantidad === 1 ? 'pago' : 'pagos'})
            </Text>
          )}
        </Text>
        {cargando || !resultado ? (
          <Text c="dimmed" size="sm">
            Calculando…
          </Text>
        ) : resultado.cantidad === 0 ? (
          <Text c="dimmed">—</Text>
        ) : (
          <Group gap="lg">
            {MONEDAS.filter((m) => resultado.totales[m] !== undefined).map((m) => (
              <Text key={m} fw={600} style={{ whiteSpace: 'nowrap' }}>
                {formatMoney(resultado.totales[m] ?? 0, m)}
              </Text>
            ))}
          </Group>
        )}
      </Group>
    </Paper>
  );
}
