import { useMemo } from 'react';
import {
  Button,
  Group,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import dayjs from 'dayjs';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { useAuth } from '@/features/auth/useAuth';
import { MONEDAS } from '@/features/suscripciones/types';
import type { Moneda } from '@/features/suscripciones/types';
import { notifyError } from '@/shared/utils/notify';
import { nombreSuscripcion } from '../format';
import { pagoSchema } from '../schema';
import { ESTADOS_PAGO } from '../types';
import type { CreatePagoDto, EstadoPago, Pago } from '../types';
import { useOpciones } from '../useOpciones';

type Valores = {
  suscripcionId: string | null;
  monto: number | string;
  moneda: Moneda;
  fecha: string | null;
  medioPagoId: string | null;
  estado: EstadoPago;
};

type PagoFormProps = {
  pago?: Pago;
  onSave: (values: CreatePagoDto) => Promise<void>;
  onCancel: () => void;
};

export function PagoForm({ pago, onSave, onCancel }: PagoFormProps) {
  const { user } = useAuth();
  const { suscripciones, mediosPago, cargando } = useOpciones();
  // Sobre las suscripciones del grupo que no son propias no se registran pagos.
  const propias = useMemo(
    () => suscripciones.filter((s) => s.usuarioId === user?.id),
    [suscripciones, user?.id],
  );
  // Al editar se muestra también la suscripción original aunque ya no sea propia.
  const opciones = useMemo(() => {
    if (!pago || propias.some((s) => s.id === pago.suscripcionId)) return propias;
    const actual = suscripciones.find((s) => s.id === pago.suscripcionId);
    return actual ? [actual, ...propias] : propias;
  }, [pago, propias, suscripciones]);

  const form = useForm<Valores>({
    initialValues: {
      suscripcionId: pago ? String(pago.suscripcionId) : null,
      monto: pago?.monto ?? '',
      moneda: pago?.moneda ?? 'ARS',
      fecha: pago?.fecha ?? dayjs().format('YYYY-MM-DD'),
      medioPagoId: pago ? String(pago.medioPagoId) : null,
      estado: pago?.estado ?? 'pagado',
    },
    validate: zod4Resolver(pagoSchema),
  });

  // En el alta, elegir la suscripción completa monto, moneda y medio de pago (editables).
  const elegirSuscripcion = (valor: string | null) => {
    form.setFieldValue('suscripcionId', valor);
    if (pago) return;
    const s = suscripciones.find((x) => String(x.id) === valor);
    if (!s) return;
    form.setFieldValue('monto', s.costo);
    form.setFieldValue('moneda', s.moneda);
    form.setFieldValue('medioPagoId', String(s.medioPagoId));
  };

  return (
    <form
      onSubmit={form.onSubmit(async (v) => {
        try {
          await onSave({
            suscripcionId: Number(v.suscripcionId),
            monto: Number(v.monto),
            moneda: v.moneda,
            fecha: v.fecha as string,
            medioPagoId: Number(v.medioPagoId),
            estado: v.estado,
          });
        } catch (error) {
          notifyError(error);
        }
      })}
    >
      <Stack>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <Select
            required
            label="Suscripción"
            searchable
            disabled={cargando}
            data={opciones.map((s) => ({ value: String(s.id), label: nombreSuscripcion(s) }))}
            {...form.getInputProps('suscripcionId')}
            onChange={elegirSuscripcion}
          />
          <Select
            required
            label="Medio de pago"
            searchable
            disabled={cargando}
            data={mediosPago.map((m) => ({ value: String(m.id), label: m.nombre }))}
            {...form.getInputProps('medioPagoId')}
          />
          <NumberInput
            required
            label="Monto"
            min={0}
            decimalScale={2}
            fixedDecimalScale
            decimalSeparator=","
            thousandSeparator="."
            allowNegative={false}
            {...form.getInputProps('monto')}
          />
          <Stack gap={4}>
            <Text size="sm" fw={500}>
              Moneda
            </Text>
            <SegmentedControl w="fit-content" data={MONEDAS} {...form.getInputProps('moneda')} />
          </Stack>
          <DateInput
            required
            label="Fecha de pago"
            valueFormat="DD/MM/YYYY"
            placeholder="Elegí una fecha"
            {...form.getInputProps('fecha')}
          />
        </SimpleGrid>
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Estado
          </Text>
          <SegmentedControl w="fit-content" data={ESTADOS_PAGO} {...form.getInputProps('estado')} />
        </Stack>
        <Group>
          <Button type="submit" loading={form.submitting}>
            Guardar
          </Button>
          <Button variant="default" disabled={form.submitting} onClick={onCancel}>
            Cancelar
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
