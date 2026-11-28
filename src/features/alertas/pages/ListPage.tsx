import { useEffect, useMemo, useState } from 'react';
import { Button, Group, Select, Stack, Title } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { Link, useNavigate } from 'react-router-dom';
import {
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorMessage,
  ExportButton,
  ListToolbar,
  PageSizeSelect,
  Pagination,
  SearchBar,
} from '@/shared/components';
import type { Column } from '@/shared/components';
import { useApiList } from '@/shared/hooks/useApiList';
import { useOrigenListado } from '@/shared/hooks/useListadoOrigen';
import { useListParams } from '@/shared/hooks/useListParams';
import { notifySuccess } from '@/shared/utils/notify';
import { alertasApi } from '../api';
import { alertaColumns } from '../columns';
import { aFechaApi } from '../fechas';
import { nombreSuscripcion } from '../format';
import { ProximasAlertas } from '../components/ProximasAlertas';
import { ESTADOS_ALERTA } from '../types';
import type { Alerta, AlertaFilters } from '../types';
import { useSuscripciones } from '../useSuscripciones';

export function AlertasListPage() {
  const navigate = useNavigate();
  const origen = useOrigenListado();
  const { params, setPage, setLimit, toggleSort, setSearch, setFilter, setFilters } =
    useListParams<AlertaFilters>();
  const { data, meta, loading, error, reload } = useApiList(alertasApi.list, params);
  const { suscripciones, cargando } = useSuscripciones();
  const [aBorrar, setABorrar] = useState<Alerta | null>(null);
  // Cambiar la key vuelve a montar el widget para que refleje la baja.
  const [bajas, setBajas] = useState(0);

  const columnasBase = useMemo(() => alertaColumns(suscripciones), [suscripciones]);
  const columns = useMemo<Column<Alerta>[]>(
    () => [
      ...columnasBase,
      {
        key: 'acciones',
        header: '',
        exportable: false,
        value: () => null,
        render: (a) => (
          <Button size="xs" variant="subtle" color="red" onClick={() => setABorrar(a)}>
            Eliminar
          </Button>
        ),
      },
    ],
    [columnasBase],
  );

  // Si un filtro o una baja deja menos páginas que la actual, volver a la última.
  useEffect(() => {
    if (!loading && meta && meta.totalPages > 0 && (params.page ?? 1) > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [loading, meta, params.page, setPage]);

  return (
    <Stack>
      <Group justify="space-between">
        <Title order={1}>Alertas</Title>
        <Button component={Link} to="/alertas/nueva">
          Nueva alerta
        </Button>
      </Group>
      <ProximasAlertas key={bajas} dias={30} titulo="Próximos vencimientos (30 días)" />
      <ListToolbar
        search={
          <SearchBar value={params.q ?? ''} onChange={setSearch} placeholder="Buscar por estado" />
        }
        filters={
          <>
            <Select
              label="Estado"
              size="xs"
              clearable
              data={ESTADOS_ALERTA}
              value={params.estado ?? null}
              onChange={(v) => setFilter('estado', v ?? undefined)}
            />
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
            <DatePickerInput
              type="range"
              label="Fecha de aviso"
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
            entity="alertas"
            columns={columnasBase}
            fetchPage={(p) => alertasApi.list({ ...params, ...p })}
            disabled={loading || !!error || !data.length}
          />
        }
      />
      {error ? (
        <ErrorMessage msg={error.msg} onRetry={reload} />
      ) : !loading && data.length === 0 ? (
        <EmptyState message="No hay alertas para mostrar" />
      ) : (
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          sortBy={params.sortBy}
          order={params.order}
          onSort={toggleSort}
          onRowClick={(a) => navigate(`/alertas/${a.id}`, { state: origen })}
        />
      )}
      <Pagination
        page={params.page ?? 1}
        totalPages={meta?.totalPages ?? 0}
        total={meta?.total}
        onChange={setPage}
      />
      <ConfirmDialog
        opened={aBorrar !== null}
        title="Eliminar alerta"
        message={`¿Eliminar la alerta #${aBorrar?.id}?`}
        onCancel={() => setABorrar(null)}
        onConfirm={async () => {
          if (!aBorrar) return;
          const res = await alertasApi.remove(aBorrar.id);
          notifySuccess(res.msg);
          setABorrar(null);
          setBajas((n) => n + 1);
          reload();
        }}
      />
    </Stack>
  );
}
