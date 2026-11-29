# src/shared

Piezas comunes para armar los listados. Componentes desde `@/shared/components`, hooks desde
`@/shared/hooks/*`, avisos desde `@/shared/utils/notify`, formato desde `@/shared/utils/format` y
export desde `@/shared/utils/export`.

## Hooks

```ts
useListParams<F>(defaults?) → { params, setPage, setLimit, setSort, toggleSort, setSearch, setFilter, setFilters, reset }
useApiList(fn, params) → { data, meta, loading, error, reload }
```

- `useListParams` guarda `page`, `limit`, `sortBy`, `order`, `q` y los filtros en la URL. Defaults:
  `page=1`, `limit=10`, `sortBy=id`, `order=desc`. `limit` acepta 10, 20 o 50. Buscar, filtrar,
  ordenar o cambiar `limit` vuelve a la página 1.
- Para cambiar varios filtros juntos (por ejemplo un rango `desde`/`hasta`) usá
  `setFilters({ desde, hasta })`: dos `setFilter` seguidos se pisan, porque `setSearchParams` no
  encola las actualizaciones.
- `useApiList` pide de nuevo cuando cambian los params y descarta respuestas viejas. `fn` recibe
  `(params, signal)`. Mientras recarga mantiene la data anterior. No notifica errores: mostralos con
  `ErrorMessage` (ver ejemplo) o con `notifyError` desde un `useEffect`.

## Column\<T>

```ts
{ key, header, sortable?, value: (row) => string | number | null, render?, width?, align?, exportable? }
```

`key` es el `sortBy` que se manda al back. `value` es texto plano (lo usa el export); `render` es
opcional y solo para la tabla. Para la columna de acciones: `exportable: false`.

## Componentes

| Componente       | Props principales                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| `DataTable`      | `columns, data, loading, sortBy, order, onSort, onRowClick, rowKey?, emptyMessage?, minWidth?` |
| `ListToolbar`    | `search, filters, actions` (slots)                                                             |
| `SearchBar`      | `value, onChange, placeholder?, debounceMs?` (400 ms)                                          |
| `PageSizeSelect` | `value, onChange, options?`                                                                    |
| `Pagination`     | `page, totalPages, onChange, total?`                                                           |
| `ExportButton`   | `entity, columns, fetchPage, disabled?`                                                        |
| `ConfirmDialog`  | `opened, message, onConfirm, onCancel, title?, confirmLabel?, cancelLabel?, color?, loading?`  |
| `Loader`         | `label?`                                                                                       |
| `EmptyState`     | `message, action?` (`action` es un nodo, por ejemplo un `<Button>`)                            |
| `ErrorMessage`   | `msg, onRetry?` (`msg` es el `error.msg` del back; con `onRetry` muestra "Reintentar")         |
| `PageHeader`     | `title, actions?`                                                                              |

- Los botones, links y switches dentro de un `render` de `DataTable` **no** disparan `onRowClick`.
- `ExportButton`: pasá `fetchPage={(p) => api.list({ ...params, ...p })}` para que respete búsqueda,
  filtros y orden. **No pagines por tu cuenta**: el botón llama a `fetchPage` de a 100 registros
  (`page=1, 2, …`) hasta completar `meta.total` y exporta todo a PDF o XLSX. Si no hay datos avisa;
  si falla una página muestra el error y no descarga nada (nunca un archivo parcial). `fetchPage`
  tiene que devolver `meta.total` y respetar `page` y `limit`. La generación de los archivos vive
  en `@/shared/utils/export`; el componente solo maneja el menú y el estado de carga.
- `ConfirmDialog`: **no captures el error en `onConfirm`**. Dejalo propagar: el diálogo lo notifica.
- `notifyError(error, fallback?)` muestra el `msg` del back; `notifySuccess(message)` confirma.

## Formato (`@/shared/utils/format`)

```ts
formatMoney(amount, 'ARS' | 'USD') → string   // es-AR, 2 decimales
formatDate(value) → 'DD/MM/YYYY'              // '—' si no hay valor o es inválido
formatDateTime(value) → 'DD/MM/YYYY HH:mm'
```

`formatMoney(1234.5, 'ARS')` da `$ 1.234,50` y `formatMoney(1234.5, 'USD')` da `US$ 1.234,50`.
Usalos en `render` y en `value` de las columnas, para que la tabla y el export muestren lo mismo.
No armes formatos propios en las features.

## Ejemplo de ListPage

```tsx
import { useEffect, useState } from 'react';
import { Button, Select } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import {
  ConfirmDialog,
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
import type { Column } from '@/shared/components';
import { useApiList } from '@/shared/hooks/useApiList';
import { useListParams } from '@/shared/hooks/useListParams';
import { notifySuccess } from '@/shared/utils/notify';
import { alertasApi } from './api';
import { alertaColumns } from './columns';
import type { Alerta, AlertaFilters } from './types';

export function AlertasListPage() {
  const navigate = useNavigate();
  const { params, setPage, setLimit, toggleSort, setSearch, setFilter } =
    useListParams<AlertaFilters>();
  const { data, meta, loading, error, reload } = useApiList(alertasApi.list, params);
  const [aBorrar, setABorrar] = useState<Alerta | null>(null);

  // Después de borrar el último registro de la última página, ir a la anterior.
  useEffect(() => {
    if (!loading && meta && meta.totalPages > 0 && (params.page ?? 1) > meta.totalPages) {
      setPage(meta.totalPages);
    }
  }, [loading, meta, params.page, setPage]);

  const columns: Column<Alerta>[] = [
    ...alertaColumns,
    {
      key: 'acciones',
      header: '',
      exportable: false,
      value: () => null,
      render: (a) => (
        <Button size="xs" onClick={() => setABorrar(a)}>
          Eliminar
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Alertas" />
      <ListToolbar
        search={<SearchBar value={params.q ?? ''} onChange={setSearch} />}
        filters={
          <>
            <Select
              label="Estado"
              size="xs"
              clearable
              data={['activa', 'descartada']}
              value={params.estado ?? null}
              onChange={(v) => setFilter('estado', v ?? undefined)}
            />
            <PageSizeSelect value={params.limit ?? 10} onChange={setLimit} />
          </>
        }
        actions={
          <ExportButton
            entity="alertas"
            columns={columns}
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
          onRowClick={(a) => navigate(`/alertas/${a.id}`)}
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
        message={`¿Eliminar la alerta #${aBorrar?.id}?`}
        onCancel={() => setABorrar(null)}
        onConfirm={async () => {
          if (!aBorrar) return;
          await alertasApi.remove(aBorrar.id); // sin try/catch
          notifySuccess('Alerta eliminada');
          setABorrar(null);
          reload();
        }}
      />
    </>
  );
}
```
