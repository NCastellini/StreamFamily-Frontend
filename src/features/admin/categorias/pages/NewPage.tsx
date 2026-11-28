import { Anchor, Stack, Title } from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { notifySuccess } from '@/shared/utils/notify';
import { categoriasApi } from '../api';
import { CategoriaForm } from '../components/CategoriaForm';

export function CategoriaNewPage() {
  const navigate = useNavigate();
  const volverA = useVolverAlListado('/admin/categorias');

  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a categorías
      </Anchor>
      <Title order={1}>Crear categoría</Title>
      <CategoriaForm
        onCancel={() => navigate(volverA)}
        onSave={async (input) => {
          const { data, msg } = await categoriasApi.create(input);
          notifySuccess(msg);
          navigate(`/admin/categorias/${data.id}`, {
            replace: true,
            state: { listado: volverA },
          });
        }}
      />
    </Stack>
  );
}
