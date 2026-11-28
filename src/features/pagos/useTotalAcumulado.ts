import { useEffect, useState } from 'react';
import { obtenerTodos } from '@/shared/utils/export';
import type { ListParams } from '@/shared/types/list.types';
import type { Moneda } from '@/features/suscripciones/types';
import { pagosApi } from './api';
import type { PagoFilters } from './types';

export type TotalAcumulado = {
  /** Suma por moneda (solo las monedas que aparecen en el filtro). */
  totales: Partial<Record<Moneda, number>>;
  cantidad: number;
};

type Estado = {
  clave: string | null;
  resultado: TotalAcumulado | null;
  error: string;
};

const MSG_ERROR = 'No se pudo calcular el total acumulado';

/**
 * Suma los montos de TODOS los pagos del filtro aplicado (búsqueda y filtros, sin importar la
 * página ni el orden). Se vuelve a calcular cuando cambia el filtro o `total` (cantidad de
 * resultados), por ejemplo después de una baja. Con `total` undefined espera a que cargue el listado.
 */
export function useTotalAcumulado(
  params: ListParams<PagoFilters>,
  total: number | undefined,
): { resultado: TotalAcumulado | null; cargando: boolean; error: string; reintentar: () => void } {
  // Paginación y orden no cambian el total: solo cuentan la búsqueda y los filtros.
  const claveFiltros = JSON.stringify({
    q: params.q,
    suscripcionId: params.suscripcionId,
    estado: params.estado,
    desde: params.desde,
    hasta: params.hasta,
  });
  const [intento, setIntento] = useState(0);
  const [estado, setEstado] = useState<Estado>({ clave: null, resultado: null, error: '' });

  useEffect(() => {
    if (total === undefined) return;
    const controller = new AbortController();
    const claveActual = `${claveFiltros}|${total}|${intento}`;
    const filtrosActuales = JSON.parse(claveFiltros) as ListParams<PagoFilters>;

    // Orden fijo por id para que las páginas no se solapen ni salteen registros.
    obtenerTodos((p) =>
      pagosApi.list({ ...filtrosActuales, sortBy: 'id', order: 'asc', ...p }, controller.signal),
    ).then(
      (pagos) => {
        if (controller.signal.aborted) return;
        const centavos: Partial<Record<Moneda, number>> = {};
        for (const p of pagos) {
          centavos[p.moneda] = (centavos[p.moneda] ?? 0) + Math.round(p.monto * 100);
        }
        const totales: Partial<Record<Moneda, number>> = {};
        for (const [moneda, valor] of Object.entries(centavos)) {
          totales[moneda as Moneda] = valor / 100;
        }
        setEstado({
          clave: claveActual,
          resultado: { totales, cantidad: pagos.length },
          error: '',
        });
      },
      (cause: unknown) => {
        if (controller.signal.aborted) return;
        setEstado({
          clave: claveActual,
          resultado: null,
          error: cause instanceof Error && cause.message ? cause.message : MSG_ERROR,
        });
      },
    );
    return () => controller.abort();
  }, [claveFiltros, intento, total]);

  const esActual = estado.clave === `${claveFiltros}|${total}|${intento}`;
  return {
    resultado: esActual ? estado.resultado : null,
    cargando: total !== undefined && !esActual,
    error: esActual ? estado.error : '',
    reintentar: () => setIntento((n) => n + 1),
  };
}
