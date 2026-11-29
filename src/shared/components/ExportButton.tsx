import { useState } from 'react';
import { Button, Menu } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { ApiResponse } from '@/shared/types/api.types';
import { exportarRegistros } from '@/shared/utils/export.ts';
import type { FormatoExport } from '@/shared/utils/export.ts';
import { notifyError } from '@/shared/utils/notify';
import type { Column } from './DataTable/types';

export type ExportButtonProps<T> = {
  entity: string;
  columns: Column<T>[];
  fetchPage: (p: { page: number; limit: number }) => Promise<ApiResponse<T[]>>;
  disabled?: boolean;
};

export function ExportButton<T>({ entity, columns, fetchPage, disabled }: ExportButtonProps<T>) {
  const [generando, setGenerando] = useState(false);

  const exportar = async (formato: FormatoExport) => {
    setGenerando(true);
    try {
      const cantidad = await exportarRegistros({ entity, formato, columns, fetchPage });
      if (cantidad === 0) {
        notifications.show({
          color: 'yellow',
          title: 'Sin datos',
          message: 'No hay datos para exportar',
        });
      }
    } catch (e) {
      notifyError(e, 'No se pudo exportar');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <Menu position="bottom-end" disabled={disabled || generando}>
      <Menu.Target>
        <Button variant="default" loading={generando} disabled={disabled}>
          Exportar
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item onClick={() => exportar('pdf')}>PDF</Menu.Item>
        <Menu.Item onClick={() => exportar('xlsx')}>XLSX</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
