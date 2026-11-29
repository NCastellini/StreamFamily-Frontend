import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, Button, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { useAuth } from '@/features/auth/useAuth';
import { ConfirmDialog } from '@/shared/components';
import { notifySuccess } from '@/shared/utils/notify';
import { perfilApi } from '../api';
import { PerfilForm } from '../components/PerfilForm';
import type { Perfil } from '../types';

export function PerfilPage() {
  const { token } = useAuth();
  return <DetallePerfil key={token} />;
}

function DetallePerfil() {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(false);
  const [confirmarSimulacion, setConfirmarSimulacion] = useState(false);
  const activo = useRef(false);
  const simulacionPendiente = useRef<Promise<void> | null>(null);

  useLayoutEffect(() => {
    activo.current = true;
    return () => {
      activo.current = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    perfilApi.get(controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setPerfil(res.data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el perfil');
      },
    );
    return () => controller.abort();
  }, [intento]);

  return (
    <Stack>
      <Title order={1}>Mi perfil</Title>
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
      ) : !perfil ? (
        <Loader aria-label="Cargando perfil" />
      ) : editando ? (
        <PerfilForm
          perfil={perfil}
          onCancel={() => setEditando(false)}
          onSave={async (input) => {
            const res = await perfilApi.update(input);
            if (activo.current) {
              setPerfil(res.data);
              setEditando(false);
              notifySuccess(res.msg);
            }
          }}
        />
      ) : (
        <>
          <Paper withBorder p="md">
            <Stack gap="xs">
              <Text>ID de usuario: {perfil.id}</Text>
              <Text>Nombre: {perfil.nombre}</Text>
              <Text>Apellido: {perfil.apellido}</Text>
              <Text>Email: {perfil.email}</Text>
              <Text>Usuario: {perfil.username}</Text>
              <Text>Rol: {perfil.rol === 'admin' ? 'Administrador' : 'Cliente'}</Text>
              <Text>Moneda de referencia: {perfil.monedaReferencia}</Text>
            </Stack>
          </Paper>
          <Group>
            <Button onClick={() => setEditando(true)}>Editar perfil</Button>
            <Button variant="light" onClick={() => setConfirmarSimulacion(true)}>
              Simular cambio de contraseña
            </Button>
          </Group>
          <Text size="sm" c="dimmed">
            Esta acción es una simulación: no cambia tu contraseña ni envía un correo.
          </Text>
          <ConfirmDialog
            opened={confirmarSimulacion}
            title="Simular cambio de contraseña"
            message="Esta acción es solo una simulación. Tu contraseña no se modificará ni se enviará un correo."
            confirmLabel="Realizar simulación"
            color="blue"
            onCancel={() => setConfirmarSimulacion(false)}
            onConfirm={() => {
              if (!simulacionPendiente.current) {
                simulacionPendiente.current = perfilApi
                  .simularCambioPassword()
                  .then(({ msg }) => {
                    if (activo.current) {
                      setConfirmarSimulacion(false);
                      notifySuccess(msg);
                    }
                  })
                  .finally(() => {
                    simulacionPendiente.current = null;
                  });
              }
              return simulacionPendiente.current;
            }}
          />
        </>
      )}
    </Stack>
  );
}
