# StreamFamily-Frontend

Interfaz web de StreamFamily, gestor de suscripciones a streaming para organizar gastos individuales y familiares.

Consume la API de [StreamFamily-Backend](https://github.com/NCastellini/StreamFamily-Backend), que tiene que estar corriendo para usar la app.

## Stack

- [React 19](https://react.dev) + TypeScript, con [Vite](https://vite.dev)
- [Mantine 9](https://mantine.dev): componentes, formularios, fechas y notificaciones
- [React Router 7](https://reactrouter.com): rutas y protección por rol
- [Zod 4](https://zod.dev): validación de formularios
- Day.js (fechas), Recharts (gráficos), jsPDF y SheetJS (exportar a PDF y Excel)

## Requisitos

- Node.js **22.12 o superior**
- El back levantado (por defecto en `http://localhost:3000`)

## Instalación y ejecución

```bash
git clone https://github.com/NCastellini/StreamFamily-Frontend.git
cd StreamFamily-Frontend
git checkout dev
npm install
cp sample.env .env          # en Windows (PowerShell): Copy-Item sample.env .env
npm run dev
```

La app queda en `http://localhost:5173`. Para que el back acepte las peticiones, su `CORS_ORIGIN` tiene que incluir esa URL (es el valor por defecto del back).

## Variables de entorno

| Variable       | Ejemplo                        | Descripción                                                    |
| -------------- | ------------------------------ | -------------------------------------------------------------- |
| `VITE_API_URL` | `http://localhost:3000/api/v1` | URL base de la API, sin barra final. Mismo puerto que el back. |

El `.env` no se sube al repo; `sample.env` es la plantilla.

## Scripts

| Comando                | Qué hace                                          |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo con recarga automática     |
| `npm run build`        | Chequeo de tipos y build de producción en `dist/` |
| `npm run preview`      | Sirve el build de `dist/` para probarlo           |
| `npm run lint`         | ESLint                                            |
| `npm run format`       | Formatea el código con Prettier                   |
| `npm run format:check` | Verifica el formato sin modificar archivos        |

## Usuarios de prueba

Son los del back (datos simulados en memoria: se reinician al reiniciar el back).

| Usuario           | Contraseña        | Rol     | Para probar                         |
| ----------------- | ----------------- | ------- | ----------------------------------- |
| `lucia.fernandez` | `AdminDemo123!`   | admin   | Sección de administración           |
| `martin.gomez`    | `ClienteDemo123!` | cliente | Uso normal                          |
| `diego.lopez`     | `ClienteDemo123!` | cliente | Cuenta bloqueada (rechaza el login) |

## Módulos y rutas

El menú lateral muestra solo las secciones del rol de la sesión: el cliente ve todo menos administración, y el admin ve administración y perfil. El back valida los permisos por su cuenta.

| Módulo                   | Rutas                                                          | Rol     | Responsable |
| ------------------------ | -------------------------------------------------------------- | ------- | ----------- |
| Autenticación            | `/login`, `/registro`, `/recuperar`                            | público | Nazareno    |
| Inicio (dashboard)       | `/dashboard`                                                   | cliente | Julián      |
| Suscripciones            | `/suscripciones`, `/suscripciones/nueva`, `/suscripciones/:id` | cliente | Nicolás     |
| Medios de pago           | `/suscripciones/medios-pago`                                   | cliente | Nicolás     |
| Grupos familiares        | `/grupos`, `/grupos/nueva`, `/grupos/:id`                      | cliente | Nazareno    |
| Historial de pagos       | `/pagos`                                                       | cliente | Julián      |
| Alertas                  | `/alertas`                                                     | cliente | Alejo       |
| Administración           | `/admin/metricas`, `/admin/usuarios`, `/admin/categorias`      | admin   | Román       |
| Perfil                   | `/perfil`                                                      | ambos   | Román       |
| Router, layout y errores | `src/app`, `src/layout`                                        | —       | Nicolás     |
| Componentes compartidos  | `src/shared`                                                   | —       | Alejo       |

## Pruebas manuales de Auth, Grupos y acceso por rol

Usá las cuentas de prueba anteriores en sesiones separadas. Para comparar las respuestas de red, importá `docs/streamfamily.postman_collection.json` desde el [repositorio del backend](https://github.com/NCastellini/StreamFamily-Backend) y apuntá ambas herramientas a la misma API. Usá una instancia local para las pruebas que modifican datos. En Render, repetí los casos de lectura con el dominio publicado.

- [ ] **Auth (Negrete), login y sesión.** Sin sesión, abrir `/grupos/1` y verificar que redirige a `/login`. Iniciar sesión como cliente y como admin. Deben aterrizar en `/dashboard` y `/admin/metricas`, respectivamente. Recargar conserva la sesión y cerrarla vuelve al login. Comparar con los dos logins y los requests `/auth/me` de Postman.
- [ ] **Auth (Negrete), validación.** Una contraseña incorrecta y la cuenta bloqueada muestran el error de credenciales y no crean sesión. Probar también `/registro` y `/recuperar` con datos válidos. Ambos flujos son simulados.
- [ ] **Grupos (Negrete), listado.** Como cliente, crear más de diez grupos locales con un prefijo común. Buscar el prefijo, elegir 10 por página, ordenar por nombre y avanzar a la segunda página. En Red, comprobar `page=2`, `limit=10`, `sortBy=nombre`, `order` y `q`, y comparar filas y `meta` con el listado de Grupos de Postman usando el token cliente. Repetir con el orden inverso y otro límite permitido. Abrir un detalle y volver para verificar que se conservan los parámetros.
- [ ] **Grupos (Negrete), alta y detalle.** Crear un grupo, editar el nombre, intentar agregar un ID inexistente y comprobar que la lista de miembros se mantiene. Agregar y quitar un miembro válido. Si se transfiere la administración a un miembro activo, la cuenta anterior debe perder los permisos de edición. Eliminar el grupo temporal sin suscripciones.
- [ ] **Grupos (Negrete), gasto mensual.** Abrir el grupo propio `/grupos/1` como Martín y comparar el total por moneda y la cantidad de suscripciones activas con el request de resumen. El enlace «Ver suscripciones activas» debe abrir Suscripciones con `grupoId=1` y `estado=activa`, conservar ambos filtros al recargar y volver al grupo con Atrás.
- [ ] **Control de acceso (Negrete).** Como cliente, abrir `/admin/metricas` por URL y verificar que vuelve al Dashboard. Probar `/grupos/2` con los datos iniciales y comprobar el `404` del detalle y del resumen en Postman. Como admin, probar directamente `/grupos/1`, `/suscripciones/1`, `/pagos/1` y `/alertas/1` y comprobar que redirigen a `/admin/metricas`.

## Estructura

```
src/
├── app/         # Router, providers, página 404 y página de error general
├── layout/      # Header, menú lateral, footer y configuración del menú (navigation.ts)
├── features/    # Un módulo por sección: páginas, componentes, api, tipos y routes.tsx
└── shared/      # Cliente HTTP, componentes de listado, hooks y utilidades comunes
```

- Cada módulo registra sus rutas en `src/features/<modulo>/routes.tsx`; no hace falta tocar el router general.
- Los listados usan las piezas de `src/shared` (tabla, búsqueda, filtros, paginación y exportar). Cómo usarlas: [`src/shared/README.md`](src/shared/README.md).
- La búsqueda, los filtros, el orden y la página de cada listado viven en la URL: se pueden compartir y se conservan al volver desde un detalle.
- Ante un error inesperado se muestra la página "Algo salió mal" en lugar de una pantalla en blanco.

## Flujo de trabajo

- Ramas: `feat/<apellido>-<modulo>`, `fix/...` o `chore/...`, siempre desde `dev`.
- Commits: [Conventional Commits](https://www.conventionalcommits.org/es/) en español (`feat(suscripciones): ...`).
- Pull requests siempre a `dev`, con su issue asociado. `dev` pasa a `main` solo para las entregas.
- En cada PR, el CI (GitHub Actions) corre `npm ci`, `lint`, `format:check` y `build`; tiene que estar en verde para mergear.

## Deploy

Pendiente: se publicará en Render como sitio estático (build `npm ci && npm run build`, carpeta `dist`).
