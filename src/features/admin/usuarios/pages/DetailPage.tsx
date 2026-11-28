import { useEffect, useState } from 'react';
import { Alert, Anchor, Button, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { Link, useParams } from 'react-router-dom';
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
          <Button onClick={() => setEditando(true)}>Editar usuario</Button>
        </>
      )}
    </Stack>
  );
}
