import { useRef } from 'react';
import { Button, Group, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { notifyError } from '@/shared/utils/notify';
import { perfilSchema } from '../schema';
import type { PerfilInput } from '../types';

export function PerfilForm({
  perfil,
  onSave,
  onCancel,
}: {
  perfil: PerfilInput;
  onSave: (input: PerfilInput) => Promise<void>;
  onCancel: () => void;
}) {
  const guardadoPendiente = useRef<Promise<void> | null>(null);
  const form = useForm<PerfilInput>({
    initialValues: {
      nombre: perfil.nombre,
      apellido: perfil.apellido,
      email: perfil.email,
      monedaReferencia: perfil.monedaReferencia,
    },
    validate: zod4Resolver(perfilSchema),
  });

  function guardar(values: PerfilInput) {
    if (!guardadoPendiente.current) {
      guardadoPendiente.current = onSave({
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        email: values.email.trim().toLowerCase(),
        monedaReferencia: values.monedaReferencia,
      })
        .catch(notifyError)
        .finally(() => {
          guardadoPendiente.current = null;
        });
    }
    return guardadoPendiente.current;
  }

  return (
    <form onSubmit={(event) => form.onSubmit(guardar)(event)} noValidate>
      <Stack>
        <TextInput
          required
          label="Nombre"
          autoComplete="given-name"
          {...form.getInputProps('nombre')}
        />
        <TextInput
          required
          label="Apellido"
          autoComplete="family-name"
          {...form.getInputProps('apellido')}
        />
        <TextInput
          required
          label="Email"
          type="email"
          autoComplete="email"
          {...form.getInputProps('email')}
        />
        <Select
          required
          label="Moneda de referencia"
          allowDeselect={false}
          data={[
            { value: 'ARS', label: 'Peso argentino (ARS)' },
            { value: 'USD', label: 'Dólar estadounidense (USD)' },
          ]}
          {...form.getInputProps('monedaReferencia')}
        />
        <Group>
          <Button type="submit" loading={form.submitting}>
            Guardar cambios
          </Button>
          <Button variant="default" disabled={form.submitting} onClick={onCancel}>
            Cancelar
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
