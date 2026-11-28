import { useEffect, useState } from 'react';
import { Anchor, Badge, Button, Divider, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorMessage, Loader } from '@/shared/components';
import { formatDate, formatMoney } from '@/shared/utils/format';
import { alertasApi } from '../api';
import { nombreSuscripcion } from '../format';
import type { ProximoVencimiento } from '../types';

type ProximasAlertasProps = {
  dias?: number;
  limite?: number;
  titulo?: string;
};

type Estado = { items: ProximoVencimiento[] | null; error: string };

const cuandoVence = (dias: number) =>
  dias === 0 ? 'hoy' : dias === 1 ? 'mañana' : `en ${dias} días`;

/**
 * Próximos vencimientos del usuario, con acceso a crear la alerta que falte.
 *
 * @example
 * import { ProximasAlertas } from '@/features/alertas/components/ProximasAlertas';
 * <ProximasAlertas dias={14} limite={5} />
 */
export function ProximasAlertas({
  dias = 7,
  limite = 5,
  titulo = 'Próximas alertas',
}: ProximasAlertasProps) {
  const [estado, setEstado] = useState<Estado>({ items: null, error: '' });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    alertasApi.proximas(dias, controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setEstado({ items: res.data, error: '' });
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setEstado({
            items: null,
            error:
              cause instanceof Error ? cause.message : 'No se pudieron cargar los vencimientos',
          });
      },
    );
    return () => controller.abort();
  }, [dias, intento]);

  const { items, error } = estado;
  // El endpoint no pagina: se recorta acá.
  const visibles = items?.slice(0, limite) ?? [];

  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Group justify="space-between">
          <Title order={2} size="h4">
            {titulo}
          </Title>
          {items && items.length > limite && (
            <Anchor component={Link} to="/alertas" size="sm">
              Ver todas
            </Anchor>
          )}
        </Group>
        {error ? (
          <ErrorMessage
            msg={error}
            onRetry={() => {
              setEstado({ items: null, error: '' });
              setIntento((i) => i + 1);
            }}
          />
        ) : !items ? (
          <Loader label="Cargando vencimientos" />
        ) : visibles.length === 0 ? (
          <EmptyState message={`No hay vencimientos en los próximos ${dias} días`} />
        ) : (
          <Stack gap="xs">
            {visibles.map((v, i) => (
              <Stack key={v.suscripcionId} gap="xs">
                {i > 0 && <Divider />}
                <Group justify="space-between" wrap="nowrap">
                  <div>
                    <Text fw={500}>{nombreSuscripcion(v)}</Text>
                    <Text size="sm" c="dimmed">
                      Cobra el {formatDate(v.proximoCobro)} · {cuandoVence(v.diasRestantes)}
                    </Text>
                  </div>
                  <Group gap="sm" wrap="nowrap">
                    <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
                      {formatMoney(v.costo, v.moneda)}
                    </Text>
                    {v.tieneAlertaActiva ? (
                      <Badge color="green" variant="light">
                        Con alerta
                      </Badge>
                    ) : (
                      <Button
                        component={Link}
                        to={`/alertas/nueva?suscripcionId=${v.suscripcionId}`}
                        size="xs"
                        variant="light"
                      >
                        Crear alerta
                      </Button>
                    )}
                  </Group>
                </Group>
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
