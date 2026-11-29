import { expect, test } from '@playwright/test';

// Regresión de https://github.com/NCastellini/StreamFamily-Frontend/issues/16
test('una respuesta tardía al crear un grupo respeta la navegación a Perfil', async ({ page }) => {
  const user = { id: 42, username: 'cliente.prueba', role: 'cliente' };
  const token = `test.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')}.test`;
  let liberarAlta!: () => void;
  const altaLiberada = new Promise<void>((resolve) => {
    liberarAlta = resolve;
  });
  let indicarAltaRecibida!: () => void;
  const altaRecibida = new Promise<void>((resolve) => {
    indicarAltaRecibida = resolve;
  });
  let cantidadAltas = 0;

  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const responder = (data: unknown, msg = 'OK', status = 200) =>
      route.fulfill({ status, json: { code: status, msg, data } });

    if (path === '/api/v1/auth/login' && request.method() === 'POST') {
      expect(request.postDataJSON()).toEqual({
        identifier: 'cliente.prueba',
        password: 'clave-de-prueba',
      });
      await responder({ token, user });
    } else if (path === '/api/v1/auth/me') {
      await responder(user);
    } else if (path === '/api/v1/usuarios/me') {
      await responder({
        id: user.id,
        nombre: 'Cliente',
        apellido: 'Prueba',
        email: 'cliente@example.test',
        username: user.username,
        rol: 'cliente',
        monedaReferencia: 'ARS',
      });
    } else if (path === '/api/v1/grupos' && request.method() === 'POST') {
      cantidadAltas++;
      expect(request.postDataJSON()).toEqual({
        nombre: 'Grupo de prueba',
        administradorId: user.id,
        miembros: [user.id],
      });
      indicarAltaRecibida();
      await altaLiberada;
      await responder({ id: 101 }, 'Grupo creado', 201);
    } else if (path === '/api/v1/grupos' && request.method() === 'GET') {
      await route.fulfill({
        json: {
          code: 200,
          msg: 'OK',
          data: [],
          meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
        },
      });
    } else {
      await responder(null, 'No disponible en esta prueba', 503);
    }
  });

  await page.goto('/login');
  await page.getByLabel('Usuario o email').fill('cliente.prueba');
  await page.getByLabel('Contraseña').fill('clave-de-prueba');
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await page.getByRole('link', { name: 'Grupos familiares' }).click();
  await page.getByRole('link', { name: 'Crear grupo' }).click();
  await page.getByLabel('Nombre del grupo').fill('Grupo de prueba');
  await page.getByRole('button', { name: 'Guardar' }).click();
  await altaRecibida;

  await page.getByRole('link', { name: 'Perfil', exact: true }).click();
  await expect(page).toHaveURL(/\/perfil$/);
  await expect(page.getByRole('heading', { name: 'Mi perfil' })).toBeVisible();
  await expect(page.getByText('Usuario: cliente.prueba')).toBeVisible();

  liberarAlta();
  await expect(page.getByText('Grupo creado')).toBeVisible();
  await expect(page).toHaveURL(/\/perfil$/);
  await expect(page.getByRole('heading', { name: 'Mi perfil' })).toBeVisible();
  await expect(page.getByText('Usuario: cliente.prueba')).toBeVisible();
  expect(cantidadAltas).toBe(1);
});
