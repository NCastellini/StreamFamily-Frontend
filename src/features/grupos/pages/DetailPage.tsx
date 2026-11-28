import { useEffect, useState } from 'react';
import { Alert, Anchor, Button, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { ConfirmDialog } from '@/shared/components';
import { isApiError } from '@/shared/api/ApiError';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { notifySuccess } from '@/shared/utils/notify';
import { gruposApi } from '../api';
import { GrupoForm } from '../components/GrupoForm';
import { GastoMensual } from '../components/GastoMensual';
import { Miembros } from '../components/Miembros';
import type { Grupo } from '../types';

export function GrupoDetailPage() {
  const { id } = useParams();
  const volverA = useVolverAlListado('/grupos');
  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a grupos
      </Anchor>
      {id && /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0 ? (
        <Detalle key={id} id={Number(id)} />
      ) : (
        <Alert color="red">Grupo no encontrado</Alert>
      )}
    </Stack>
  );
}

function Detalle({ id }: { id: number }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const volverA = useVolverAlListado('/grupos');
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(false);
  const [confirmarBaja, setConfirmarBaja] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    gruposApi.getById(id, controller.signal).then(
      ({ data }) => {
        if (!controller.signal.aborted) setGrupo(data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause : new Error('No se pudo cargar el grupo'));
      },
    );
    return () => controller.abort();
  }, [id, intento]);
  if (isApiError(error) && error.status === 404)
    return <Alert color="red">Grupo no encontrado</Alert>;
  if (error)
    return (
      <Alert color="red" title={error.message}>
        <Button
          variant="light"
          onClick={() => {
            setError(null);
            setIntento((i) => i + 1);
          }}
        >
          Reintentar
        </Button>
      </Alert>
    );
  if (!grupo || !user) return <Loader aria-label="Cargando grupo" />;
  const administra = grupo.administradorId === user.id;
  return (
    <Stack>
      <Title order={1}>{grupo.nombre}</Title>
      {editando && administra ? (
        <GrupoForm
          grupo={grupo}
          userId={user.id}
          onCancel={() => setEditando(false)}
          onSave={async (nombre, administradorId) => {
            const res = await gruposApi.update(id, { nombre, administradorId });
            setGrupo(res.data);
            setEditando(false);
            notifySuccess(res.msg);
          }}
        />
      ) : (
        <>
          <Text>Administrador: usuario #{grupo.administradorId}</Text>
          {administra && (
            <Group>
              <Button onClick={() => setEditando(true)}>Editar grupo</Button>
              <Button color="red" variant="light" onClick={() => setConfirmarBaja(true)}>
                Eliminar grupo
              </Button>
            </Group>
          )}
        </>
      )}
      <GastoMensual grupoId={id} />
      {!editando && <Miembros grupo={grupo} userId={user.id} onChange={setGrupo} />}
      <ConfirmDialog
        opened={confirmarBaja}
        title="Eliminar grupo"
        message={`¿Eliminar «${grupo.nombre}»?`}
        onCancel={() => setConfirmarBaja(false)}
        onConfirm={async () => {
          const res = await gruposApi.remove(id);
          notifySuccess(res.msg);
          navigate(volverA, { replace: true });
        }}
      />
    </Stack>
  );
}
