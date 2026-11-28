import '@mantine/charts/styles.css';
import { useEffect, useState } from 'react';
import { BarChart } from '@mantine/charts';
import { Alert, Button, Loader, Paper, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';
import { formatMoney } from '@/shared/utils/format';
import { metricasApi } from '../api';
import type { Metricas } from '../types';

export function MetricasPage() {
  const [metricas, setMetricas] = useState<Metricas | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    metricasApi.get(controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setMetricas(res.data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las métricas');
      },
    );
    return () => controller.abort();
  }, [intento]);

  return (
    <Stack>
      <Title order={1}>Métricas de administración</Title>
      {error ? (
        <Alert color="red" title={error}>
          <Button
            variant="light"
            onClick={() => {
              setError('');
              setIntento((value) => value + 1);
            }}
          >
            Reintentar
          </Button>
        </Alert>
      ) : !metricas ? (
        <Loader aria-label="Cargando métricas" />
      ) : (
        <>
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
            <Indicador
              titulo="Usuarios vigentes"
              valor={metricas.totalUsuarios}
              detalle="Activos y bloqueados"
            />
            <Indicador titulo="Grupos" valor={metricas.totalGrupos} />
            <Indicador titulo="Suscripciones activas" valor={metricas.suscripcionesActivas} />
            <Indicador
              titulo="Gasto promedio mensual por cliente"
              valor={formatMoney(metricas.gastoPromedioPorUsuario, metricas.monedaReferencia)}
              detalle="Incluye clientes vigentes sin gasto"
            />
          </SimpleGrid>
          <Text size="sm" c="dimmed">
            Promedio en ARS por clientes activos o bloqueados. Los costos trimestrales y anuales se
            convierten a su equivalente mensual. Cotización USD/ARS simulada:{' '}
            {formatMoney(metricas.cotizacionUsdArs, 'ARS')} por USD.
          </Text>
          <Paper withBorder p="md">
            <Stack>
              <Title order={2}>Suscripciones activas por plataforma</Title>
              {metricas.plataformasMasContratadas.length === 0 ? (
                <Text c="dimmed">No hay suscripciones activas para mostrar.</Text>
              ) : (
                <>
                  <BarChart
                    h={Math.max(200, metricas.plataformasMasContratadas.length * 36)}
                    data={metricas.plataformasMasContratadas}
                    dataKey="nombre"
                    orientation="vertical"
                    yAxisProps={{ width: 180, interval: 0 }}
                    xAxisProps={{ allowDecimals: false }}
                    series={[
                      { name: 'cantidad', label: 'Suscripciones activas', color: 'violet.6' },
                    ]}
                    tickLine="x"
                  />
                  <Table>
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Plataforma</Table.Th>
                        <Table.Th>Suscripciones activas</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {metricas.plataformasMasContratadas.map((plataforma) => (
                        <Table.Tr key={plataforma.nombre}>
                          <Table.Td>{plataforma.nombre}</Table.Td>
                          <Table.Td>{plataforma.cantidad}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </>
              )}
            </Stack>
          </Paper>
        </>
      )}
    </Stack>
  );
}

function Indicador({
  titulo,
  valor,
  detalle,
}: {
  titulo: string;
  valor: string | number;
  detalle?: string;
}) {
  return (
    <Paper withBorder p="md">
      <Text size="sm" c="dimmed">
        {titulo}
      </Text>
      <Text size="xl" fw={700}>
        {valor}
      </Text>
      {detalle && (
        <Text size="xs" c="dimmed">
          {detalle}
        </Text>
      )}
    </Paper>
  );
}
