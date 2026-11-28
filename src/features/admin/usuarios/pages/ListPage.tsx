import { useEffect } from 'react';
import { Alert, Button, Group, Select, Stack, Title } from '@mantine/core';
import { Link, useNavigate } from 'react-router-dom';
import {
  DataTable,
  ExportButton,
  ListToolbar,
  PageSizeSelect,
  Pagination,
  SearchBar,
} from '@/shared/components';
import { useApiList } from '@/shared/hooks/useApiList';
import { useOrigenListado } from '@/shared/hooks/useListadoOrigen';
import { useListParams } from '@/shared/hooks/useListParams';
import { notifyError } from '@/shared/utils/notify';
import { usuariosApi } from '../api';
import { usuarioColumns } from '../columns';
import type { EstadoUsuario, RolUsuario, UsuarioFilters } from '../types';

export function UsuariosListPage() {
  const navigate = useNavigate();
  const origen = useOrigenListado();
  const { params, setPage, setLimit, setSearch, toggleSort, setFilter } =
    useListParams<UsuarioFilters>();
  const { data, meta, loading, error, reload } = useApiList(usuariosApi.list, params);

  useEffect(() => {
    if (error) notifyError(error);
  }, [error]);

  useEffect(() => {
    if (!loading && !error && meta && (params.page ?? 1) > Math.max(1, meta.totalPages)) {
      setPage(Math.max(1, meta.totalPages));
    }
  }, [loading, error, meta, params.page, setPage]);

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={1}>Usuarios</Title>
        <Button component={Link} to="/admin/usuarios/nueva" state={origen}>
          Crear usuario
        </Button>
      </Group>
      <ListToolbar
        search={
          <SearchBar
            value={params.q ?? ''}
            onChange={setSearch}
            placeholder="Buscar por nombre, apellido o email"
          />
        }
        filters={
          <>
            <Select
              label="Rol"
              size="xs"
              clearable
              data={[
                { value: 'admin', label: 'Administrador' },
                { value: 'cliente', label: 'Cliente' },
              ]}
              value={params.rol ?? null}
              onChange={(value) => setFilter('rol', (value as RolUsuario | null) ?? undefined)}
            />
            <Select
              label="Estado"
              size="xs"
              clearable
              data={[
                { value: 'activo', label: 'Activo' },
                { value: 'bloqueado', label: 'Bloqueado' },
                { value: 'inactivo', label: 'Inactivo' },
              ]}
              value={params.estado ?? null}
              onChange={(value) =>
                setFilter('estado', (value as EstadoUsuario | null) ?? undefined)
              }
            />
            <PageSizeSelect value={params.limit ?? 10} onChange={setLimit} />
          </>
        }
        actions={
          <ExportButton
            entity="usuarios"
            columns={usuarioColumns}
            fetchPage={(page) => usuariosApi.list({ ...params, ...page })}
            disabled={loading || !!error || !data.length}
          />
        }
      />
      {error ? (
        <Alert color="red" title={error.msg}>
          <Button variant="light" onClick={reload}>
            Reintentar
          </Button>
        </Alert>
      ) : (
        <DataTable
          columns={usuarioColumns}
          data={data}
          loading={loading}
          sortBy={params.sortBy}
          order={params.order}
          onSort={toggleSort}
          onRowClick={(usuario) => navigate(`/admin/usuarios/${usuario.id}`, { state: origen })}
          emptyMessage="No se encontraron usuarios"
        />
      )}
      {!error && (
        <Pagination
          page={params.page ?? 1}
          totalPages={meta?.totalPages ?? 0}
          total={meta?.total}
          onChange={setPage}
        />
      )}
    </Stack>
  );
}
