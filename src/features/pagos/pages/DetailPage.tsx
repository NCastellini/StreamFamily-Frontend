import { useEffect, useState, type ReactNode } from 'react';
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog, ErrorMessage, Loader } from '@/shared/components';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { formatDate, formatMoney } from '@/shared/utils/format';
import { notifySuccess } from '@/shared/utils/notify';
import { pagosApi } from '../api';
import { PagoForm } from '../components/PagoForm';
import { colorEstadoPago, labelEstadoPago, nombreSuscripcion } from '../format';
import type { CreatePagoDto, Pago, UpdatePagoDto } from '../types';
import { useOpciones } from '../useOpciones';

export function PagoDetailPage() {
  const { id } = useParams();
  const volverA = useVolverAlListado('/pagos');
  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a pagos
      </Anchor>
      {id && /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0 ? (
        <Detalle key={id} id={Number(id)} />
      ) : (
        <Alert color="red">Pago no encontrado</Alert>
      )}
    </Stack>
  );
}

function Dato({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text>{children}</Text>
    </div>
  );
}

// Solo lo que cambió: el back responde 400 si llegan campos que no se pueden editar.
function camposCambiados(pago: Pago, values: CreatePagoDto): UpdatePagoDto {
  return Object.fromEntries(
    Object.entries(values).filter(([k, v]) => pago[k as keyof CreatePagoDto] !== v),
  ) as UpdatePagoDto;
}

function Detalle({ id }: { id: number }) {
  const navigate = useNavigate();
  const volverA = useVolverAlListado('/pagos');
  const { suscripciones, mediosPago } = useOpciones();
  const [pago, setPago] = useState<Pago | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(false);
  const [confirmarBaja, setConfirmarBaja] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    pagosApi.getById(id, controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setPago(res.data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el pago');
      },
    );
    return () => controller.abort();
  }, [id, intento]);

  if (error)
    return (
      <ErrorMessage
        msg={error}
        onRetry={() => {
          setError('');
          setIntento((i) => i + 1);
        }}
      />
    );
  if (!pago) return <Loader label="Cargando pago" />;

  const suscripcion = suscripciones.find((s) => s.id === pago.suscripcionId);
  const medioPago = mediosPago.find((m) => m.id === pago.medioPagoId);

  return (
    <Stack>
      <Group gap="sm">
        <Title order={1}>Pago #{pago.id}</Title>
        <Badge color={colorEstadoPago(pago.estado)} variant="light" size="lg">
          {labelEstadoPago(pago.estado)}
        </Badge>
      </Group>

      {editando ? (
        <PagoForm
          pago={pago}
          onCancel={() => setEditando(false)}
          onSave={async (values) => {
            const cambios = camposCambiados(pago, values);
            if (Object.keys(cambios).length === 0) {
              setEditando(false);
              return;
            }
            const res = await pagosApi.update(id, cambios);
            setPago(res.data);
            setEditando(false);
            notifySuccess(res.msg);
          }}
        />
      ) : (
        <>
          <Paper withBorder p="md">
            <SimpleGrid cols={{ base: 1, sm: 3 }}>
              <Dato label="Suscripción">
                {suscripcion ? nombreSuscripcion(suscripcion) : `#${pago.suscripcionId}`}
              </Dato>
              <Dato label="Monto">{formatMoney(pago.monto, pago.moneda)}</Dato>
              <Dato label="Fecha de pago">{formatDate(pago.fecha)}</Dato>
              <Dato label="Medio de pago">{medioPago?.nombre ?? `#${pago.medioPagoId}`}</Dato>
            </SimpleGrid>
          </Paper>
          <Group>
            <Button onClick={() => setEditando(true)}>Editar</Button>
            <Button color="red" variant="light" onClick={() => setConfirmarBaja(true)}>
              Eliminar
            </Button>
          </Group>
        </>
      )}

      <ConfirmDialog
        opened={confirmarBaja}
        title="Eliminar pago"
        message={`¿Eliminar el pago #${pago.id}?`}
        onCancel={() => setConfirmarBaja(false)}
        onConfirm={async () => {
          const res = await pagosApi.remove(id);
          notifySuccess(res.msg);
          navigate(volverA, { replace: true });
        }}
      />
    </Stack>
  );
}
