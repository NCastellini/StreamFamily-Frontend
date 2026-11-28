import { useEffect, useMemo, useRef } from 'react';
import {
  Alert,
  Button,
  Chip,
  Group,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { zod4Resolver } from 'mantine-form-zod-resolver';
import { useAuth } from '@/features/auth/useAuth';
import type { Suscripcion } from '@/features/suscripciones/types';
import { formatDate } from '@/shared/utils/format';
import { notifyError } from '@/shared/utils/notify';
import { diasEntre, fechaAvisoSugerida, hoyLocal, proximoCobro } from '../fechas';
import { nombreSuscripcion } from '../format';
import { alertaSchema } from '../schema';
import { ESTADOS_ALERTA } from '../types';
import type { Alerta, AlertaFormValues, EstadoAlerta } from '../types';
import { useSuscripciones } from '../useSuscripciones';

const DIAS_RAPIDOS = ['1', '3', '5', '7'];

type Valores = {
  suscripcionId: string | null;
  diasAnticipacion: number | string;
  fechaAviso: string | null;
  estado: EstadoAlerta;
};

type AlertaFormProps = {
  alerta?: Alerta;
  suscripcionIdInicial?: number;
  onSave: (values: AlertaFormValues) => Promise<void>;
  onCancel: () => void;
};

const proximoCobroDe = (s: Suscripcion, hoy: string) =>
  proximoCobro(s.fechaCobro, s.frecuencia, hoy);

export function AlertaForm({ alerta, suscripcionIdInicial, onSave, onCancel }: AlertaFormProps) {
  const { user } = useAuth();
  const { suscripciones, cargando } = useSuscripciones();
  // Sobre las suscripciones del grupo que no son propias el back responde 422.
  const propias = useMemo(
    () => suscripciones.filter((s) => s.usuarioId === user?.id),
    [suscripciones, user?.id],
  );

  const form = useForm<Valores>({
    initialValues: {
      suscripcionId: alerta ? String(alerta.suscripcionId) : null,
      diasAnticipacion: alerta?.diasAnticipacion ?? 7,
      fechaAviso: alerta?.fechaAviso ?? null,
      estado: alerta?.estado ?? 'activa',
    },
    validate: zod4Resolver(alertaSchema),
  });

  const sugerir = (suscripcionId: string | null, dias: number | string) => {
    const suscripcion = propias.find((s) => String(s.id) === suscripcionId);
    const n = Number(dias);
    if (suscripcion && Number.isInteger(n) && n >= 1 && n <= 30) {
      form.setFieldValue(
        'fechaAviso',
        fechaAvisoSugerida(proximoCobroDe(suscripcion, hoyLocal()), n),
      );
    }
  };

  const cambiarDias = (dias: number | string) => {
    form.setFieldValue('diasAnticipacion', dias);
    sugerir(form.getValues().suscripcionId, dias);
  };

  // La suscripción de la URL solo se preselecciona si es propia; si no, el Select queda vacío.
  const preseleccionada = useRef(false);
  useEffect(() => {
    if (alerta || suscripcionIdInicial === undefined || cargando || preseleccionada.current) return;
    preseleccionada.current = true;
    const suscripcion = propias.find((s) => s.id === suscripcionIdInicial);
    if (!suscripcion) return;
    form.setFieldValue('suscripcionId', String(suscripcion.id));
    const dias = Number(form.getValues().diasAnticipacion);
    form.setFieldValue(
      'fechaAviso',
      fechaAvisoSugerida(proximoCobroDe(suscripcion, hoyLocal()), dias),
    );
  }, [alerta, suscripcionIdInicial, cargando, propias, form]);

  const hoy = hoyLocal();
  const { suscripcionId, diasAnticipacion, fechaAviso } = form.values;
  const elegida = propias.find((s) => String(s.id) === suscripcionId);
  const proximo = elegida ? proximoCobroDe(elegida, hoy) : null;
  // Se calcula desde la fecha del form para que la ayuda siga siendo cierta si la editan a mano.
  const anticipacion = proximo && fechaAviso ? diasEntre(fechaAviso, proximo) : null;

  return (
    <form
      onSubmit={form.onSubmit(async (v) => {
        try {
          await onSave({
            suscripcionId: Number(v.suscripcionId),
            diasAnticipacion: Number(v.diasAnticipacion),
            fechaAviso: v.fechaAviso as string,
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
            data={propias.map((s) => ({
              value: String(s.id),
              label: nombreSuscripcion(s),
            }))}
            {...form.getInputProps('suscripcionId')}
            onChange={(v) => {
              form.setFieldValue('suscripcionId', v);
              sugerir(v, form.getValues().diasAnticipacion);
            }}
          />
          <Stack gap="xs">
            <NumberInput
              required
              label="Días de anticipación"
              min={1}
              max={30}
              allowDecimal={false}
              {...form.getInputProps('diasAnticipacion')}
              onChange={cambiarDias}
            />
            {/* Con un valor fuera de los accesos rápidos ningún chip queda marcado. */}
            <Chip.Group
              value={
                DIAS_RAPIDOS.includes(String(diasAnticipacion)) ? String(diasAnticipacion) : ''
              }
              onChange={(v) => cambiarDias(Number(v))}
            >
              <Group gap="xs">
                {DIAS_RAPIDOS.map((d) => (
                  <Chip key={d} value={d} size="xs">
                    {d === '1' ? '1 día' : `${d} días`}
                  </Chip>
                ))}
              </Group>
            </Chip.Group>
            {proximo && fechaAviso && anticipacion !== null && (
              <Text size="sm" c="dimmed">
                {anticipacion >= 0
                  ? `Te vamos a avisar el ${formatDate(fechaAviso)}, ${anticipacion} ${anticipacion === 1 ? 'día' : 'días'} antes del cobro del ${formatDate(proximo)}`
                  : `Te vamos a avisar el ${formatDate(fechaAviso)}, después del cobro del ${formatDate(proximo)}`}
              </Text>
            )}
          </Stack>
          <DateInput
            required
            label="Fecha de aviso"
            valueFormat="DD/MM/YYYY"
            placeholder="Elegí una fecha"
            {...form.getInputProps('fechaAviso')}
          />
          <TextInput label="Canal" value="Email" disabled readOnly />
        </SimpleGrid>
        {fechaAviso && fechaAviso < hoy && (
          <Alert color="yellow">
            La fecha de aviso ya pasó, así que el aviso no va a llegar a tiempo. Podés guardarla
            igual o elegir menos días de anticipación.
          </Alert>
        )}
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Estado
          </Text>
          <SegmentedControl
            w="fit-content"
            data={ESTADOS_ALERTA}
            {...form.getInputProps('estado')}
          />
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
