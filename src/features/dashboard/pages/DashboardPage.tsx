import { useEffect, useState } from 'react';
import { SimpleGrid, Stack } from '@mantine/core';
import { ProximasAlertas } from '@/features/alertas/components/ProximasAlertas';
import { ErrorMessage, Loader, PageHeader } from '@/shared/components';
import { formatMoney } from '@/shared/utils/format';
import { dashboardApi } from '../api';
import { DistribucionCategorias } from '../components/DistribucionCategorias';
import { GastoCard } from '../components/GastoCard';
import { SubtotalNucleos } from '../components/SubtotalNucleos';
import type { GastoCategoria, Resumen } from '../types';

type Datos = { resumen: Resumen; categorias: GastoCategoria[] };

export function DashboardPage() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      dashboardApi.resumen(controller.signal),
      dashboardApi.categorias(controller.signal),
    ]).then(
      ([resumen, categorias]) => {
        if (!controller.signal.aborted)
          setDatos({ resumen: resumen.data, categorias: categorias.data ?? [] });
      },
      (cause: unknown) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar el inicio');
      },
    );
    return () => controller.abort();
  }, [intento]);

  return (
    <Stack>
      <PageHeader title="Inicio" />
      {error ? (
        <ErrorMessage
          msg={error}
          onRetry={() => {
            setError('');
            setDatos(null);
            setIntento((i) => i + 1);
          }}
        />
      ) : !datos ? (
        <Loader label="Cargando resumen" />
      ) : (
        <>
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <GastoCard
              titulo="Gasto mensual"
              monto={datos.resumen.gastoMensual}
              moneda={datos.resumen.monedaReferencia}
              detalle={`${datos.resumen.suscripcionesActivas} suscripciones activas · USD a ${formatMoney(datos.resumen.cotizacionUsdArs, 'ARS')}`}
            />
            <GastoCard
              titulo="Gasto anual"
              monto={datos.resumen.gastoAnual}
              moneda={datos.resumen.monedaReferencia}
              detalle="Gasto mensual × 12"
            />
          </SimpleGrid>
          <SimpleGrid cols={{ base: 1, md: 2 }}>
            <DistribucionCategorias
              items={datos.categorias}
              moneda={datos.resumen.monedaReferencia}
            />
            <SubtotalNucleos />
          </SimpleGrid>
        </>
      )}
      <ProximasAlertas dias={14} limite={5} titulo="Próximas renovaciones" />
    </Stack>
  );
}
