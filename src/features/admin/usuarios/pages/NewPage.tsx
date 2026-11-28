import { useLayoutEffect, useRef } from 'react';
import { Anchor, Stack, Title } from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { notifySuccess } from '@/shared/utils/notify';
import { usuariosApi } from '../api';
import { UsuarioForm } from '../components/UsuarioForm';

export function UsuarioNewPage() {
  const navigate = useNavigate();
  const volverA = useVolverAlListado('/admin/usuarios');
  const formularioActivo = useRef(false);

  useLayoutEffect(() => {
    formularioActivo.current = true;
    return () => {
      formularioActivo.current = false;
    };
  }, []);

  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a usuarios
      </Anchor>
      <Title order={1}>Crear usuario</Title>
      <UsuarioForm
        onCancel={() => navigate(volverA)}
        onSave={async (input) => {
          const { msg } = await usuariosApi.create(input);
          notifySuccess(msg);
          if (formularioActivo.current) navigate(volverA, { replace: true });
        }}
      />
    </Stack>
  );
}
