import type { ReactNode } from 'react';
import { Group, Title } from '@mantine/core';

export type PageHeaderProps = {
  title: string;
  // Botones o controles alineados a la derecha del título.
  actions?: ReactNode;
};

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <Group justify="space-between" align="center" gap="sm">
      <Title order={1}>{title}</Title>
      {actions && <Group gap="sm">{actions}</Group>}
    </Group>
  );
}
