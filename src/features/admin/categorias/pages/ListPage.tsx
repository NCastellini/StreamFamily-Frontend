import { useEffect } from 'react';
import { Alert, Button, Group, Stack, Title } from '@mantine/core';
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
import { categoriasApi } from '../api';
import { categoriaColumns } from '../columns';

export function CategoriasListPage() {
  const navigate = useNavigate();
  const origen = useOrigenListado();
  const { params, setPage, setLimit, setSearch, toggleSort } = useListParams();
  const { data, meta, loading, error, reload } = useApiList(categoriasApi.list, params);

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
        <Title order={1}>Categorías</Title>
        <Button component={Link} to="/admin/categorias/nueva" state={origen}>
          Crear categoría
        </Button>
      </Group>
      <ListToolbar
        search={
          <SearchBar
            value={params.q ?? ''}
            onChange={setSearch}
            placeholder="Buscar por nombre o descripción"
          />
        }
        filters={<PageSizeSelect value={params.limit ?? 10} onChange={setLimit} />}
        actions={
          <ExportButton
            entity="categorias"
            columns={categoriaColumns}
            fetchPage={(page) => categoriasApi.list({ ...params, ...page })}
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
          columns={categoriaColumns}
          data={data}
          loading={loading}
          sortBy={params.sortBy}
          order={params.order}
          onSort={toggleSort}
          onRowClick={(categoria) =>
            navigate(`/admin/categorias/${categoria.id}`, { state: origen })
          }
          emptyMessage={
            params.q
              ? 'No se encontraron categorías para esa búsqueda'
              : 'No hay categorías para mostrar'
          }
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
