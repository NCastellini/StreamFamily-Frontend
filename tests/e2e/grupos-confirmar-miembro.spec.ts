import { expect, test } from '@playwright/test';

const user = { id: 42, username: 'cliente.prueba', role: 'cliente' };
const grupo = { id: 11, nombre: 'Grupo de prueba', administradorId: user.id, miembros: [user.id] };
const candidato = { id: 12, nombre: 'Ana', apellido: 'Pérez' };
const grupoApi = '**/api/v1/grupos/11';
const dialogTitle = 'Confirmar alta de miembro';

test.beforeEach(async ({ page }) => {
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString('base64url');
  await page.addInitScript((token) => {
    localStorage.setItem('streamfamily.auth.token', token);
  }, `test.${payload}.test`);
  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({ json: { code: 200, msg: 'OK', data: user } }),
  );
  await page.route(grupoApi, (route) =>
    route.fulfill({ json: { code: 200, msg: 'OK', data: grupo } }),
  );
  await page.route(`${grupoApi}/resumen`, (route) =>
    route.fulfill({
      json: {
        code: 200,
        msg: 'OK',
        data: {
          grupoId: grupo.id,
          nombre: grupo.nombre,
          cantidadMiembros: 1,
          suscripcionesActivas: 0,
          subtotalMensual: { ARS: 0, USD: 0 },
        },
      },
    }),
  );
  await page.route(`${grupoApi}/miembros/candidatos/12`, async (route) => {
    expect(route.request().method()).toBe('GET');
    await route.fulfill({ json: { code: 200, msg: 'OK', data: candidato } });
  });
});

test('muestra la identidad, permite cancelar y envía una sola alta al confirmar', async ({
  page,
}) => {
  const altas: unknown[] = [];
  let liberarAlta!: () => void;
  const altaLiberada = new Promise<void>((resolve) => {
    liberarAlta = resolve;
  });
  await page.route(`${grupoApi}/miembros`, async (route) => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    altas.push(request.postDataJSON());
    await altaLiberada;
    await route.fulfill({
      status: 201,
      json: {
        code: 201,
        msg: 'Miembro agregado',
        data: { ...grupo, miembros: [user.id, candidato.id] },
      },
    });
  });

  try {
    await page.goto('/grupos/11');
    const id = page.getByRole('textbox', { name: 'ID del usuario' });
    const agregar = page.getByRole('button', { name: 'Agregar miembro' });
    const dialog = page.getByRole('dialog', { name: dialogTitle });

    await id.fill('12');
    await agregar.click();
    await expect(dialog.getByText('¿Querés agregar a Ana Pérez (ID 12) al grupo?')).toBeVisible();
    expect(altas).toHaveLength(0);

    await dialog.getByRole('button', { name: 'Cancelar' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Miembros (1)' })).toBeVisible();
    await expect(id).toHaveValue('12');
    expect(altas).toHaveLength(0);

    await agregar.click();
    const confirmar = dialog.getByRole('button', { name: 'Confirmar', exact: true });
    await confirmar.click();
    await expect(confirmar).toBeDisabled();
    await expect.poll(() => altas.length).toBe(1);
    await page.keyboard.press('Enter');
    liberarAlta();

    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Miembros (2)' })).toBeVisible();
    await expect(page.getByText('Usuario #12', { exact: true })).toBeVisible();
    await expect(id).toHaveValue('');
    expect(altas).toEqual([{ usuarioId: 12 }]);
  } finally {
    liberarAlta();
  }
});

test('muestra el error de consulta y permite corregir el ID', async ({ page }) => {
  await page.route(`${grupoApi}/miembros/candidatos/99`, (route) =>
    route.fulfill({
      status: 400,
      json: { code: 400, msg: 'No hay una cuenta disponible para ese ID', data: null },
    }),
  );

  await page.goto('/grupos/11');
  const id = page.getByRole('textbox', { name: 'ID del usuario' });
  const agregar = page.getByRole('button', { name: 'Agregar miembro' });
  const dialog = page.getByRole('dialog', { name: dialogTitle });

  await id.fill('99');
  await agregar.click();
  await expect(page.getByText('No hay una cuenta disponible para ese ID')).toBeVisible();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Miembros (1)' })).toBeVisible();

  await id.fill('12');
  await expect(page.getByText('No hay una cuenta disponible para ese ID')).toBeHidden();
  await agregar.click();
  await expect(dialog.getByText('¿Querés agregar a Ana Pérez (ID 12) al grupo?')).toBeVisible();
});
