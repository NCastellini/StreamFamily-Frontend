import { useEffect, useState } from 'react';
import { suscripcionesApi } from '@/features/suscripciones/api';
import type { Suscripcion } from '@/features/suscripciones/types';
import { notifyError } from '@/shared/utils/notify';

type Opciones = { suscripciones: Suscripcion[]; cargando: boolean };

/** Suscripciones del usuario para los selects y las etiquetas de alertas. */
export function useSuscripciones(): Opciones {
  const [opciones, setOpciones] = useState<Opciones>({ suscripciones: [], cargando: true });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    suscripcionesApi.list({ limit: 100, sortBy: 'plataforma', order: 'asc' }, signal).then(
      (res) => {
        if (!signal.aborted) setOpciones({ suscripciones: res.data, cargando: false });
      },
      (error: unknown) => {
        if (signal.aborted) return;
        notifyError(error, 'No se pudieron cargar las suscripciones');
        setOpciones((previo) => ({ ...previo, cargando: false }));
      },
    );
    return () => controller.abort();
  }, []);

  return opciones;
}
