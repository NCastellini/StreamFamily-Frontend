import type { ReactNode } from 'react';
import { Center, Stack, Text } from '@mantine/core';

export type EmptyStateProps = {
  message: string;
  // Acción opcional, por ejemplo un `<Button>` para crear el primer registro.
  action?: ReactNode;
};

export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <Center py="xl">
      <Stack align="center" gap="sm">
        <Text c="dimmed" ta="center">
          {message}
        </Text>
        {action}
      </Stack>
    </Center>
  );
}
