import { useEffect, useState } from 'react';
import { mediosPagoApi, suscripcionesApi } from '@/features/suscripciones/api';
import type { MedioPago, Suscripcion } from '@/features/suscripciones/types';
import { notifyError } from '@/shared/utils/notify';

type Opciones = {
  suscripciones: Suscripcion[];
  mediosPago: MedioPago[];
  cargando: boolean;
};

/** Suscripciones y medios de pago del usuario para los selects y las etiquetas de pagos. */
export function useOpciones(): Opciones {
  const [opciones, setOpciones] = useState<Opciones>({
    suscripciones: [],
    mediosPago: [],
    cargando: true,
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([
      suscripcionesApi.list({ limit: 100, sortBy: 'plataforma', order: 'asc' }, signal),
      mediosPagoApi.list({ limit: 100, sortBy: 'nombre', order: 'asc' }, signal),
    ]).then(
      ([suscripciones, mediosPago]) => {
        if (signal.aborted) return;
        setOpciones({
          suscripciones: suscripciones.data,
          mediosPago: mediosPago.data,
          cargando: false,
        });
      },
      (error: unknown) => {
        if (signal.aborted) return;
        notifyError(error, 'No se pudieron cargar las opciones');
        setOpciones((previo) => ({ ...previo, cargando: false }));
      },
    );
    return () => controller.abort();
  }, []);

  return opciones;
}
