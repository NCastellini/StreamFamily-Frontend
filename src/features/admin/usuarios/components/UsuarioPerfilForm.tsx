import { useRef } from 'react';
import { Button, Group, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { notifyError } from '@/shared/utils/notify';
import { usuarioPerfilSchema } from '../schema';
import type { UsuarioPerfilInput } from '../types';

export function UsuarioPerfilForm({
  usuario,
  onSave,
  onCancel,
}: {
  usuario: UsuarioPerfilInput;
  onSave: (input: UsuarioPerfilInput) => Promise<void>;
  onCancel: () => void;
}) {
  const guardadoPendiente = useRef<Promise<void> | null>(null);
  const form = useForm<UsuarioPerfilInput>({
    initialValues: {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      username: usuario.username,
      rol: usuario.rol,
    },
    validate: zod4Resolver(usuarioPerfilSchema),
  });

  function guardar(values: UsuarioPerfilInput) {
    if (!guardadoPendiente.current) {
      guardadoPendiente.current = onSave({
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        email: values.email.trim().toLowerCase(),
        username: values.username.trim().toLowerCase(),
        rol: values.rol,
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
