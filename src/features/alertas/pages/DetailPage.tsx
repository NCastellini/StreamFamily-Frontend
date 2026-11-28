import { useEffect, useState, type ReactNode } from 'react';
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '@/shared/components';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { notifyError, notifySuccess } from '@/shared/utils/notify';
import { alertasApi } from '../api';
import { AlertaForm } from '../components/AlertaForm';
import { colorEstadoAlerta, labelEstadoAlerta, nombreSuscripcion } from '../format';
import type { Alerta, AlertaFormValues } from '../types';
import { useSuscripciones } from '../useSuscripciones';

export function AlertaDetailPage() {
  const { id } = useParams();
  const volverA = useVolverAlListado('/alertas');
  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a alertas
      </Anchor>
      {id && /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0 ? (
        <Detalle key={id} id={Number(id)} />
      ) : (
        <Alert color="red">Alerta no encontrada</Alert>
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
function camposCambiados(alerta: Alerta, values: AlertaFormValues): Partial<AlertaFormValues> {
  return Object.fromEntries(
    Object.entries(values).filter(([k, v]) => alerta[k as keyof AlertaFormValues] !== v),
  ) as Partial<AlertaFormValues>;
}

function Detalle({ id }: { id: number }) {
  const navigate = useNavigate();
  const volverA = useVolverAlListado('/alertas');
  const { suscripciones } = useSuscripciones();
  const [alerta, setAlerta] = useState<Alerta | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(false);
  const [confirmarBaja, setConfirmarBaja] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    alertasApi.getById(id, controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setAlerta(res.data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar la alerta');
      },
    );
    return () => controller.abort();
  }, [id, intento]);

  if (error)
    return (
      <Alert color="red" title={error}>
        <Button
          variant="light"
          onClick={() => {
            setError('');
            setIntento((i) => i + 1);
          }}
        >
          Reintentar
        </Button>
      </Alert>
    );
  if (!alerta) return <Loader aria-label="Cargando alerta" />;

  const suscripcion = suscripciones.find((s) => s.id === alerta.suscripcionId);
  const descartada = alerta.estado === 'descartada';

  async function enviar() {
    setEnviando(true);
    try {
      const res = await alertasApi.enviar(id);
      notifySuccess(`Aviso enviado a ${res.data.destinatario}`);
    } catch (e) {
      notifyError(e);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Stack>
      <Group gap="sm">
        <Title order={1}>Alerta #{alerta.id}</Title>
        <Badge color={colorEstadoAlerta(alerta.estado)} variant="light" size="lg">
          {labelEstadoAlerta(alerta.estado)}
        </Badge>
      </Group>

      {editando ? (
        <AlertaForm
          alerta={alerta}
          onCancel={() => setEditando(false)}
          onSave={async (values) => {
            const cambios = camposCambiados(alerta, values);
            if (Object.keys(cambios).length === 0) {
              setEditando(false);
              return;
            }
            const res = await alertasApi.update(id, cambios);
            setAlerta(res.data);
            setEditando(false);
            notifySuccess(res.msg);
          }}
        />
      ) : (
        <>
          <Paper withBorder p="md">
            <SimpleGrid cols={{ base: 1, sm: 3 }}>
              <Dato label="Suscripción">
                {suscripcion ? nombreSuscripcion(suscripcion) : `#${alerta.suscripcionId}`}
              </Dato>
              <Dato label="Días de anticipación">{alerta.diasAnticipacion}</Dato>
              <Dato label="Fecha de aviso">{formatDate(alerta.fechaAviso)}</Dato>
              <Dato label="Canal">Email</Dato>
              <Dato label="Creada">{formatDateTime(alerta.creadaEn)}</Dato>
            </SimpleGrid>
          </Paper>
          <Group>
            <Button onClick={() => setEditando(true)}>Editar</Button>
            {/* El span deja ver el tooltip aunque el botón esté deshabilitado. */}
            <Tooltip label="No se puede enviar una alerta descartada" disabled={!descartada}>
              <span>
                <Button
                  variant="light"
                  disabled={descartada}
                  loading={enviando}
                  onClick={() => void enviar()}
                >
                  Enviar aviso
                </Button>
              </span>
            </Tooltip>
            <Button color="red" variant="light" onClick={() => setConfirmarBaja(true)}>
              Eliminar
            </Button>
          </Group>
        </>
      )}

      <ConfirmDialog
        opened={confirmarBaja}
        title="Eliminar alerta"
        message={`¿Eliminar la alerta #${alerta.id}?`}
        onCancel={() => setConfirmarBaja(false)}
        onConfirm={async () => {
          const res = await alertasApi.remove(id);
          notifySuccess(res.msg);
          navigate(volverA, { replace: true });
        }}
      />
    </Stack>
  );
}
