import { useEffect, useRef, useState } from 'react';
import { Alert, Anchor, Button, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { Link, useParams } from 'react-router-dom';
import { ConfirmDialog } from '@/shared/components';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { formatDate } from '@/shared/utils/format';
import { notifySuccess } from '@/shared/utils/notify';
import { usuariosApi } from '../api';
import { UsuarioPerfilForm } from '../components/UsuarioPerfilForm';
import type { Usuario } from '../types';

export function UsuarioDetailPage() {
  const { id } = useParams();
  const volverA = useVolverAlListado('/admin/usuarios');

  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a usuarios
      </Anchor>
      {id && /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0 ? (
        <Detalle key={id} id={Number(id)} />
      ) : (
        <Alert color="red">Usuario no encontrado</Alert>
      )}
    </Stack>
  );
}

function Detalle({ id }: { id: number }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(false);
  const [accion, setAccion] = useState<'bloquear' | 'desbloquear' | 'baja' | null>(null);
  const accionPendiente = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    usuariosApi.getById(id, controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setUsuario(res.data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el usuario');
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
  if (!usuario) return <Loader aria-label="Cargando usuario" />;

  return (
    <Stack>
      <Title order={1}>Detalle de usuario</Title>
      {editando ? (
        <UsuarioPerfilForm
          usuario={usuario}
          onCancel={() => setEditando(false)}
          onSave={async (input) => {
            const res = await usuariosApi.update(id, input);
            setUsuario(res.data);
            setEditando(false);
            notifySuccess(res.msg);
          }}
        />
      ) : (
        <>
          <Paper withBorder p="md">
            <Stack gap="xs">
              <Text>ID: {usuario.id}</Text>
              <Text>Nombre: {usuario.nombre}</Text>
              <Text>Apellido: {usuario.apellido}</Text>
              <Text>Email: {usuario.email}</Text>
              <Text>Usuario: {usuario.username}</Text>
              <Text>Rol: {usuario.rol}</Text>
              <Text>Estado: {usuario.estado}</Text>
              <Text>Fecha de alta: {formatDate(usuario.creadoEn)}</Text>
            </Stack>
          </Paper>
          <Group>
            <Button onClick={() => setEditando(true)}>Editar usuario</Button>
            {usuario.estado !== 'inactivo' && (
              <>
                <Button
                  variant="light"
                  color={usuario.estado === 'activo' ? 'orange' : 'blue'}
                  onClick={() =>
                    setAccion(usuario.estado === 'activo' ? 'bloquear' : 'desbloquear')
                  }
                >
                  {usuario.estado === 'activo' ? 'Bloquear usuario' : 'Desbloquear usuario'}
                </Button>
                <Button color="red" variant="light" onClick={() => setAccion('baja')}>
                  Dar de baja
                </Button>
              </>
            )}
          </Group>
        </>
      )}
      <ConfirmDialog
        opened={accion !== null}
        title={
          accion === 'baja'
            ? 'Dar de baja usuario'
            : accion === 'bloquear'
              ? 'Bloquear usuario'
              : 'Desbloquear usuario'
        }
        message={
          accion === 'baja'
            ? `¿Dar de baja a «${usuario.username}»? Quedará inactivo y no se podrá desbloquear desde aquí.`
            : `¿${accion === 'bloquear' ? 'Bloquear' : 'Desbloquear'} a «${usuario.username}»?`
        }
        confirmLabel={
          accion === 'baja' ? 'Dar de baja' : accion === 'bloquear' ? 'Bloquear' : 'Desbloquear'
        }
        color={accion === 'baja' ? 'red' : accion === 'bloquear' ? 'orange' : 'blue'}
        onCancel={() => setAccion(null)}
        onConfirm={() => {
          if (!accionPendiente.current && accion) {
            accionPendiente.current = (async () => {
              const res =
                accion === 'baja'
                  ? await usuariosApi.remove(id)
                  : await usuariosApi.changeState(
                      id,
                      accion === 'bloquear' ? 'bloqueado' : 'activo',
                    );
              setUsuario(res.data);
              setAccion(null);
              notifySuccess(accion === 'baja' ? 'Usuario dado de baja' : res.msg);
            })().finally(() => {
              accionPendiente.current = null;
            });
          }
          return accionPendiente.current ?? Promise.resolve();
        }}
      />
    </Stack>
  );
}
