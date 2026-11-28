import { useEffect, useState } from 'react';
import { Alert, Anchor, Button, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '@/shared/components';
import { useVolverAlListado } from '@/shared/hooks/useListadoOrigen';
import { notifySuccess } from '@/shared/utils/notify';
import { categoriasApi } from '../api';
import { CategoriaForm } from '../components/CategoriaForm';
import type { Categoria } from '../types';

export function CategoriaDetailPage() {
  const { id } = useParams();
  const volverA = useVolverAlListado('/admin/categorias');

  return (
    <Stack>
      <Anchor component={Link} to={volverA}>
        Volver a categorías
      </Anchor>
      {id && /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0 ? (
        <Detalle key={id} id={Number(id)} />
      ) : (
        <Alert color="red">Categoría no encontrada</Alert>
      )}
    </Stack>
  );
}

function Detalle({ id }: { id: number }) {
  const navigate = useNavigate();
  const volverA = useVolverAlListado('/admin/categorias');
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const [editando, setEditando] = useState(false);
  const [confirmarBaja, setConfirmarBaja] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    categoriasApi.getById(id, controller.signal).then(
      (res) => {
        if (!controller.signal.aborted) setCategoria(res.data);
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar la categoría');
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
  if (!categoria) return <Loader aria-label="Cargando categoría" />;

  return (
    <Stack>
      <Title order={1}>{categoria.nombre}</Title>
      {editando ? (
        <CategoriaForm
          categoria={categoria}
          onCancel={() => setEditando(false)}
          onSave={async (input) => {
            const res = await categoriasApi.update(id, input);
            setCategoria(res.data);
            setEditando(false);
            notifySuccess(res.msg);
          }}
        />
      ) : (
        <>
          <Paper withBorder p="md">
            <Stack gap="xs">
              <Text>ID: {categoria.id}</Text>
              <Text>Nombre: {categoria.nombre}</Text>
              <Text>Descripción: {categoria.descripcion || '—'}</Text>
            </Stack>
          </Paper>
          <Group>
            <Button onClick={() => setEditando(true)}>Editar categoría</Button>
            <Button color="red" variant="light" onClick={() => setConfirmarBaja(true)}>
              Eliminar categoría
            </Button>
          </Group>
        </>
      )}
      <ConfirmDialog
        opened={confirmarBaja}
        title="Eliminar categoría"
        message={`¿Eliminar la categoría «${categoria.nombre}»?`}
        onCancel={() => setConfirmarBaja(false)}
        onConfirm={async () => {
          const res = await categoriasApi.remove(id);
          notifySuccess(res.msg);
          navigate(volverA, { replace: true });
        }}
      />
    </Stack>
  );
}
