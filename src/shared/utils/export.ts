import dayjs from 'dayjs';
import type { ApiResponse } from '@/shared/types/api.types';
import type { Column } from '@/shared/components/DataTable/types';

export type FormatoExport = 'pdf' | 'xlsx';

export type FetchPage<T> = (p: { page: number; limit: number }) => Promise<ApiResponse<T[]>>;

export const LIMITE_POR_PAGINA = 100;
const COLUMNAS_PARA_HORIZONTAL = 5;

type Fila = (string | number)[];

/**
 * Pide las páginas de a `LIMITE_POR_PAGINA`, una por vez, hasta juntar `meta.total` registros.
 * Si una página falla, o el resultado no coincide con `meta.total`, lanza error: nunca devuelve
 * una lista parcial.
 */

export async function obtenerTodos<T>(fetchPage: FetchPage<T>): Promise<T[]> {
  const registros: T[] = [];
  let total = 0;

  for (let page = 1; ; page++) {
    const res = await fetchPage({ page, limit: LIMITE_POR_PAGINA });
    const lote = res.data ?? [];

    if (page === 1) {
      if (typeof res.meta?.total !== 'number') {
        throw new Error('La respuesta no incluye meta.total para completar la exportación');
      }
      total = res.meta.total;
    }

    registros.push(...lote);
    if (registros.length >= total) break;
    if (lote.length === 0) throw new Error('La exportación quedó incompleta: faltan registros');
  }

  if (registros.length !== total) {
    throw new Error('Los registros obtenidos no coinciden con el total esperado');
  }
  return registros;
}

async function descargarXlsx(nombre: string, encabezados: string[], filas: Fila[]) {
  const XLSX = await import('xlsx');
  const hoja = XLSX.utils.aoa_to_sheet([encabezados, ...filas]);
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Datos');
  XLSX.writeFile(libro, nombre);
}

async function descargarPdf(nombre: string, encabezados: string[], filas: Fila[]) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const horizontal = encabezados.length > COLUMNAS_PARA_HORIZONTAL;
  const doc = new jsPDF({ orientation: horizontal ? 'landscape' : 'portrait' });
  autoTable(doc, { head: [encabezados], body: filas });
  doc.save(nombre);
}

export type ExportarParams<T> = {
  entity: string;
  formato: FormatoExport;
  columns: Column<T>[];
  fetchPage: FetchPage<T>;
};

/**
 * Obtiene todos los registros del listado y descarga el PDF o XLSX.
 * Devuelve la cantidad exportada; si es 0 no se descarga nada.
 * Lanza error (sin descargar) si falla cualquier página.
 */

export async function exportarRegistros<T>({
  entity,
  formato,
  columns,
  fetchPage,
}: ExportarParams<T>): Promise<number> {
  const registros = await obtenerTodos(fetchPage);
  if (registros.length === 0) return 0;

  const exportables = columns.filter((c) => c.exportable !== false);
  const encabezados = exportables.map((c) => c.header);
  const filas = registros.map((row) => exportables.map((c) => c.value(row) ?? ''));
  const nombre = `${entity}_${dayjs().format('YYYY-MM-DD')}.${formato}`;

  if (formato === 'xlsx') await descargarXlsx(nombre, encabezados, filas);
  else await descargarPdf(nombre, encabezados, filas);
  return registros.length;
}
