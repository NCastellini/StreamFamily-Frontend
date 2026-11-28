import { useRef } from 'react';
import { Button, Group, Stack, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { notifyError } from '@/shared/utils/notify';
import { categoriaSchema } from '../schema';
import type { CategoriaInput } from '../types';

export function CategoriaForm({
  categoria,
  onSave,
  onCancel,
}: {
  categoria?: CategoriaInput;
  onSave: (input: CategoriaInput) => Promise<void>;
  onCancel: () => void;
}) {
  const guardadoPendiente = useRef<Promise<void> | null>(null);
  const form = useForm<CategoriaInput>({
    initialValues: {
      nombre: categoria?.nombre ?? '',
      descripcion: categoria?.descripcion ?? '',
    },
    validate: zod4Resolver(categoriaSchema),
  });

  function guardar(values: CategoriaInput) {
    if (!guardadoPendiente.current) {
      guardadoPendiente.current = onSave({
        nombre: values.nombre.trim(),
        descripcion: values.descripcion.trim(),
      })
        .catch(notifyError)
        .finally(() => {
          guardadoPendiente.current = null;
        });
    }
    return guardadoPendiente.current;
  }

  return (
    <form onSubmit={(event) => form.onSubmit(guardar)(event)}>
      <Stack>
        <TextInput required label="Nombre" {...form.getInputProps('nombre')} />
        <Textarea label="Descripción" {...form.getInputProps('descripcion')} />
        <Group>
          <Button type="submit" loading={form.submitting}>
            Guardar
          </Button>
          <Button variant="default" disabled={form.submitting} onClick={onCancel}>
            Cancelar
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
