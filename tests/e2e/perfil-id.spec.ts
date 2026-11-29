import { expect, test } from '@playwright/test';

for (const { role, id } of [
  { role: 'cliente', id: 42 },
  { role: 'admin', id: 73 },
] as const) {
  test(`Mi perfil muestra el ID de un ${role} como dato de solo lectura`, async ({ page }) => {
    const user = { id, username: `${role}.prueba`, role };
    const perfil = {
      id,
      username: user.username,
      nombre: 'Usuario',
      apellido: 'Prueba',
      email: `${role}@example.test`,
      rol: role,
      monedaReferencia: 'ARS',
    };
    const payload = Buffer.from(
      JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
    ).toString('base64url');
    await page.addInitScript((token) => {
      localStorage.setItem('streamfamily.auth.token', token);
    }, `test.${payload}.test`);
    await page.route('**/api/v1/auth/me', (route) =>
      route.fulfill({ json: { code: 200, msg: 'OK', data: user } }),
    );
    await page.route('**/api/v1/usuarios/me', (route) =>
      route.fulfill({ json: { code: 200, msg: 'OK', data: perfil } }),
    );

    await page.goto('/perfil');
    const idVisible = page.getByText(`ID de usuario: ${perfil.id}`, { exact: true });
    await expect(idVisible).toBeVisible();

    await page.getByRole('button', { name: 'Editar perfil' }).click();
    await expect(page.getByRole('button', { name: 'Guardar cambios' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'ID de usuario' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(idVisible).toBeVisible();
  });
}
