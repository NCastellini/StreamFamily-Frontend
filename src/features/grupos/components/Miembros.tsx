import { useEffect, useRef, useState } from 'react';
import { Button, Group, Paper, Stack, Text, TextInput, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/shared/components';
import { notifySuccess } from '@/shared/utils/notify';
import { gruposApi } from '../api';
import { usuarioIdSchema } from '../schema';
import type { CandidatoMiembro, Grupo } from '../types';

export function Miembros({
  grupo,
  userId,
  onChange,
}: {
  grupo: Grupo;
  userId: number;
  onChange: (grupo: Grupo) => void;
}) {
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  const [consultando, setConsultando] = useState(false);
  const [candidato, setCandidato] = useState<CandidatoMiembro | null>(null);
  const [quitar, setQuitar] = useState<number | null>(null);
  const consultaPendiente = useRef<AbortController | null>(null);
  const administra = grupo.administradorId === userId;
  const salir = quitar === userId;
  const preparandoAlta = consultando || candidato !== null;

  useEffect(() => () => consultaPendiente.current?.abort(), []);

  async function consultarCandidato() {
    if (consultaPendiente.current || candidato) return;
    const parsed = usuarioIdSchema.safeParse(id);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    const controller = new AbortController();
    consultaPendiente.current = controller;
    setError('');
    setConsultando(true);
    try {
      const { data } = await gruposApi.candidatoMiembro(grupo.id, parsed.data, controller.signal);
      if (!controller.signal.aborted) setCandidato(data);
    } catch (e) {
      if (!controller.signal.aborted) {
        setError(e instanceof Error ? e.message : 'No se pudo consultar el ID. Reintentá.');
      }
    } finally {
      consultaPendiente.current = null;
      if (!controller.signal.aborted) setConsultando(false);
    }
  }
  return (
    <Paper withBorder p="md">
      <Stack>
        <Title order={2} size="h3">
          Miembros ({grupo.miembros.length})
        </Title>
        {grupo.miembros.map((miembro) => (
          <Group key={miembro} justify="space-between">
            <Text>
              Usuario #{miembro}
              {miembro === userId ? ' (vos)' : ''}
            </Text>
            {administra && miembro !== userId && (
              <Button
                size="xs"
                variant="subtle"
                color="red"
                aria-label={`Quitar al usuario ${miembro}`}
                disabled={preparandoAlta}
                onClick={() => setQuitar(miembro)}
              >
                Quitar
              </Button>
            )}
          </Group>
        ))}
        {administra ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void consultarCandidato();
            }}
          >
            <Group align="flex-end">
              <TextInput
                label="ID del usuario"
                inputMode="numeric"
                value={id}
                error={error}
                disabled={preparandoAlta}
                onChange={(e) => {
                  setId(e.currentTarget.value);
                  setError('');
                }}
              />
              <Button type="submit" loading={consultando} disabled={candidato !== null}>
                Agregar miembro
              </Button>
            </Group>
          </form>
        ) : (
          <Button variant="light" color="red" onClick={() => setQuitar(userId)}>
            Salir del grupo
          </Button>
        )}
        <ConfirmDialog
          opened={candidato !== null}
          title="Confirmar alta de miembro"
          confirmLabel="Confirmar"
          color="blue"
          message={
            candidato
              ? `¿Querés agregar a ${candidato.nombre} ${candidato.apellido} (ID ${candidato.id}) al grupo?`
              : ''
          }
          onCancel={() => setCandidato(null)}
          onConfirm={async () => {
            if (!candidato) return;
            const res = await gruposApi.addMember(grupo.id, candidato.id);
            onChange(res.data);
            setCandidato(null);
            setId('');
            notifySuccess(res.msg);
          }}
        />
        <ConfirmDialog
          opened={quitar !== null}
          title={salir ? 'Salir del grupo' : 'Quitar miembro'}
          confirmLabel={salir ? 'Salir' : 'Quitar'}
          message={
            salir
              ? `¿Salir de «${grupo.nombre}»? Perderás acceso a su detalle.`
              : `¿Quitar al usuario #${quitar}?`
          }
          onCancel={() => setQuitar(null)}
          onConfirm={async () => {
            if (quitar === null) return;
            const res = await gruposApi.removeMember(grupo.id, quitar);
            notifySuccess(salir ? 'Saliste del grupo' : res.msg);
            setQuitar(null);
            if (salir) navigate('/grupos', { replace: true });
            else onChange(res.data);
          }}
        />
      </Stack>
    </Paper>
  );
}
