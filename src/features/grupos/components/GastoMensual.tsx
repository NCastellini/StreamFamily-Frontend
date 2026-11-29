import { Anchor, Paper, Stack, Text, Title } from '@mantine/core';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage, Loader } from '@/shared/components';
import { formatMoney } from '@/shared/utils/format';
import { gruposApi } from '../api';
import type { ResumenGrupo } from '../types';

export function GastoMensual({ grupoId }: { grupoId: number }) {
  const [resumen, setResumen] = useState<ResumenGrupo | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    gruposApi.resumen(grupoId, controller.signal).then(
      ({ data }) => {
        if (!controller.signal.aborted) setResumen(data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el gasto mensual');
        }
      },
    );
    return () => controller.abort();
  }, [grupoId, intento]);

  function reintentar() {
    setError('');
    setIntento((actual) => actual + 1);
  }

  return (
    <Paper component="section" aria-label="Gasto mensual" withBorder p="md">
      <Stack gap="xs">
        <Title order={2} size="h3">
          Gasto mensual
        </Title>
        {error && <ErrorMessage msg={error} onRetry={reintentar} />}
        {!error && !resumen && <Loader label="Cargando gasto mensual" />}
        {resumen && (
          <>
            {(['ARS', 'USD'] as const).map((moneda) => (
              <Text key={moneda}>{formatMoney(resumen.subtotalMensual[moneda], moneda)}</Text>
            ))}
            <Text>Suscripciones activas: {resumen.suscripcionesActivas}</Text>
          </>
        )}
        <Anchor component={Link} to={`/suscripciones?grupoId=${grupoId}&estado=activa`}>
          Ver suscripciones activas
        </Anchor>
      </Stack>
    </Paper>
  );
}
