import { Center, Loader as MantineLoader, Stack, Text } from '@mantine/core';

export type LoaderProps = {
  label?: string;
};

export function Loader({ label }: LoaderProps) {
  return (
    <Center py="xl" role="status" aria-live="polite">
      <Stack align="center" gap="xs">
        <MantineLoader />
        {label && (
          <Text size="sm" c="dimmed">
            {label}
          </Text>
        )}
      </Stack>
    </Center>
  );
}
