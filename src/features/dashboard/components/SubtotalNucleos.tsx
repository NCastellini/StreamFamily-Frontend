import { useEffect, useState } from 'react';
import { Anchor, Paper, Stack, Table, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { gruposApi } from '@/features/grupos/api';
import type { Grupo, ResumenGrupo } from '@/features/grupos/types';
import { EmptyState, ErrorMessage, Loader } from '@/shared/components';
import { formatMoney } from '@/shared/utils/format';

type Fila = { grupo: Grupo; resumen: ResumenGrupo };

// Subtotal mensual de cada núcleo (grupo familiar), tomado del resumen de cada grupo.
export function SubtotalNucleos() {
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    gruposApi
      .list({ limit: 100, sortBy: 'nombre', order: 'asc' }, signal)
      .then(async (res) => {
        const resumenes = await Promise.all(res.data.map((g) => gruposApi.resumen(g.id, signal)));
        return res.data.map((grupo, i) => ({ grupo, resumen: resumenes[i].data }));
      })
      .then(
        (resultado) => {
          if (!signal.aborted) setFilas(resultado);
        },
        (cause: unknown) => {
          if (!signal.aborted)
            setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los núcleos');
        },
      );
    return () => controller.abort();
  }, [intento]);

  return (
    <Paper withBorder p="md" component="section" aria-label="Subtotal por núcleo">
      <Stack gap="sm">
        <Title order={2} size="h4">
          Subtotal mensual por núcleo
        </Title>
        {error ? (
          <ErrorMessage
            msg={error}
            onRetry={() => {
              setError('');
              setFilas(null);
              setIntento((i) => i + 1);
            }}
          />
        ) : !filas ? (
          <Loader label="Cargando núcleos" />
        ) : filas.length === 0 ? (
          <EmptyState message="No pertenecés a ningún grupo" />
        ) : (
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Núcleo</Table.Th>
                <Table.Th ta="right">ARS</Table.Th>
                <Table.Th ta="right">USD</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filas.map(({ grupo, resumen }) => (
                <Table.Tr key={grupo.id}>
                  <Table.Td>
                    <Anchor component={Link} to={`/grupos/${grupo.id}`}>
                      {grupo.nombre}
                    </Anchor>
                  </Table.Td>
                  <Table.Td ta="right" style={{ whiteSpace: 'nowrap' }}>
                    {formatMoney(resumen.subtotalMensual.ARS, 'ARS')}
                  </Table.Td>
                  <Table.Td ta="right" style={{ whiteSpace: 'nowrap' }}>
                    {formatMoney(resumen.subtotalMensual.USD, 'USD')}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Stack>
    </Paper>
  );
}
