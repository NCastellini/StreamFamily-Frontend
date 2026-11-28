import { useEffect, useMemo } from 'react';
import { Button, Select, Stack } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import dayjs from 'dayjs';
import { Link, useNavigate } from 'react-router-dom';
import {
  DataTable,
  EmptyState,
  ErrorMessage,
  ExportButton,
  ListToolbar,
  PageHeader,
  PageSizeSelect,
  Pagination,
  SearchBar,
} from '@/shared/components';
import { useApiList } from '@/shared/hooks/useApiList';
import { useOrigenListado } from '@/shared/hooks/useListadoOrigen';
import { useListParams } from '@/shared/hooks/useListParams';
import { pagosApi } from '../api';
import { TotalAcumulado } from '../components/TotalAcumulado';
import { pagoColumns } from '../columns';
import { nombreSuscripcion } from '../format';
import type { PagoFilters } from '../types';
import { ESTADOS_PAGO } from '../types';
import { useOpciones } from '../useOpciones';
import { useTotalAcumulado } from '../useTotalAcumulado';

// Valor de un DatePickerInput → 'YYYY-MM-DD' para la query del back.
const aFechaApi = (v: string | null) => (v ? dayjs(v).format('YYYY-MM-DD') : undefined);

export function PagosListPage() {
  const navigate = useNavigate();
  const origen = useOrigenListado();
  const { params, setPage, setLimit, toggleSort, setSearch, setFilter, setFilters } =
    useListParams<PagoFilters>({ sortBy: 'fecha' });
  const { data, meta, loading, error, reload } = useApiList(pagosApi.list, params);
  const { suscripciones, mediosPago, cargando } = useOpciones();
  const total = useTotalAcumulado(params, meta?.total);

  const columns = useMemo(
    () => pagoColumns(suscripciones, mediosPago),
    [suscripciones, mediosPago],
  );

  // Si un filtro deja menos páginas que la actual, volver a la última.
  useEffect(() => {
    if (!loading && !error && meta && meta.totalPages > 0 && (params.page ?? 1) > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [loading, error, meta, params.page, setPage]);

  return (
    <Stack>
      <PageHeader
        title="Historial de pagos"
        actions={
          <Button component={Link} to="/pagos/nueva">
            Registrar pago
          </Button>
        }
      />
      <ListToolbar
        search={
          <SearchBar value={params.q ?? ''} onChange={setSearch} placeholder="Buscar pagos" />
        }
        filters={
          <>
            <Select
              label="Suscripción"
              size="xs"
              clearable
              searchable
              disabled={cargando}
              data={suscripciones.map((s) => ({
                value: String(s.id),
                label: nombreSuscripcion(s),
              }))}
              value={params.suscripcionId ?? null}
              onChange={(v) => setFilter('suscripcionId', v ?? undefined)}
            />
            <Select
              label="Estado"
              size="xs"
              clearable
              data={ESTADOS_PAGO}
              value={params.estado ?? null}
              onChange={(v) => setFilter('estado', v ?? undefined)}
            />
            <DatePickerInput
              type="range"
              label="Fecha de pago"
              size="xs"
              clearable
              valueFormat="DD/MM/YYYY"
              placeholder="Desde – hasta"
              value={[params.desde ?? null, params.hasta ?? null]}
              onChange={([desde, hasta]) =>
                setFilters({ desde: aFechaApi(desde), hasta: aFechaApi(hasta) })
              }
            />
            <PageSizeSelect value={params.limit ?? 10} onChange={setLimit} />
          </>
        }
        actions={
          <ExportButton
            entity="pagos"
            columns={columns}
            fetchPage={(p) => pagosApi.list({ ...params, ...p })}
            disabled={loading || !!error || !data.length}
          />
        }
      />
      <TotalAcumulado
        resultado={total.resultado}
        cargando={total.cargando}
        error={total.error}
        onRetry={total.reintentar}
      />
      {error ? (
        <ErrorMessage msg={error.msg} onRetry={reload} />
      ) : !loading && data.length === 0 ? (
        <EmptyState
          message={
            params.q || params.suscripcionId || params.estado || params.desde || params.hasta
              ? 'No hay pagos para ese filtro'
              : 'Todavía no registraste pagos'
          }
          action={
            <Button component={Link} to="/pagos/nueva" variant="light">
              Registrar pago
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          sortBy={params.sortBy}
          order={params.order}
          onSort={toggleSort}
          onRowClick={(p) => navigate(`/pagos/${p.id}`, { state: origen })}
        />
      )}
      <Pagination
        page={params.page ?? 1}
        totalPages={meta?.totalPages ?? 0}
        total={meta?.total}
        onChange={setPage}
      />
    </Stack>
  );
}
