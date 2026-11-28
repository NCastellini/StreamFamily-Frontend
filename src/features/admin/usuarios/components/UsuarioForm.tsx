import { useRef } from 'react';
import { Button, Group, PasswordInput, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { notifyError } from '@/shared/utils/notify';
import { crearUsuarioSchema } from '../schema';
import type { CrearUsuarioInput } from '../types';

export function UsuarioForm({
  onSave,
  onCancel,
}: {
  onSave: (input: CrearUsuarioInput) => Promise<void>;
  onCancel: () => void;
}) {
  const guardadoPendiente = useRef<Promise<void> | null>(null);
  const form = useForm<CrearUsuarioInput>({
    initialValues: {
      nombre: '',
      apellido: '',
      email: '',
      username: '',
      password: '',
      rol: 'cliente',
    },
    validate: zod4Resolver(crearUsuarioSchema),
  });

  function guardar(values: CrearUsuarioInput) {
    if (!guardadoPendiente.current) {
      guardadoPendiente.current = onSave({
        ...values,
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        email: values.email.trim().toLowerCase(),
        username: values.username.trim().toLowerCase(),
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
        <TextInput required label="Email" type="email" {...form.getInputProps('email')} />
        <TextInput
          required
          label="Usuario"
          autoCapitalize="none"
          {...form.getInputProps('username')}
        />
        <PasswordInput
          required
          label="Contraseña"
          autoComplete="new-password"
          {...form.getInputProps('password')}
        />
        <Select
          required
          label="Rol"
          allowDeselect={false}
          data={[
            { value: 'cliente', label: 'Cliente' },
            { value: 'admin', label: 'Administrador' },
          ]}
          {...form.getInputProps('rol')}
        />
        <Group>
          <Button type="submit" loading={form.submitting}>
            Crear usuario
          </Button>
          <Button variant="default" disabled={form.submitting} onClick={onCancel}>
            Cancelar
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
