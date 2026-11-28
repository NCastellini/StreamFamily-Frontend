import { useLayoutEffect, useRef } from 'react';
import { Anchor, Stack, Title } from '@mantine/core';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { notifySuccess } from '@/shared/utils/notify';
import { alertasApi } from '../api';
import { AlertaForm } from '../components/AlertaForm';

export function NuevaAlertaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const param = searchParams.get('suscripcionId');
  const suscripcionIdInicial =
    param && /^\d+$/.test(param) && Number(param) > 0 ? Number(param) : undefined;
  const formularioActivo = useRef(false);
  useLayoutEffect(() => {
    formularioActivo.current = true;
    return () => {
      formularioActivo.current = false;
    };
  }, []);

  if (!user) return null;
  return (
    <Stack>
      <Anchor component={Link} to="/alertas">
        Volver a alertas
      </Anchor>
      <Title order={1}>Nueva alerta</Title>
      <AlertaForm
        suscripcionIdInicial={suscripcionIdInicial}
        onCancel={() => navigate('/alertas')}
        onSave={async (values) => {
          const { data, msg } = await alertasApi.create({
            ...values,
            usuarioId: user.id,
            canal: 'email',
          });
          notifySuccess(msg);
          if (formularioActivo.current) navigate(`/alertas/${data.id}`, { replace: true });
        }}
      />
    </Stack>
  );
}
