import { useLayoutEffect, useRef } from 'react';
import { Anchor, Stack, Title } from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import { notifySuccess } from '@/shared/utils/notify';
import { pagosApi } from '../api';
import { PagoForm } from '../components/PagoForm';

export function NuevoPagoPage() {
  const navigate = useNavigate();
  const formularioActivo = useRef(false);
  useLayoutEffect(() => {
    formularioActivo.current = true;
    return () => {
      formularioActivo.current = false;
    };
  }, []);

  return (
    <Stack>
      <Anchor component={Link} to="/pagos">
        Volver a pagos
      </Anchor>
      <Title order={1}>Registrar pago</Title>
      <PagoForm
        onCancel={() => navigate('/pagos')}
        onSave={async (values) => {
          const { data, msg } = await pagosApi.create(values);
          notifySuccess(msg);
          if (formularioActivo.current) navigate(`/pagos/${data.id}`, { replace: true });
        }}
      />
    </Stack>
  );
}
