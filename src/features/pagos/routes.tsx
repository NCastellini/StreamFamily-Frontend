import type { RouteObject } from 'react-router-dom';
import { PagoDetailPage } from './pages/DetailPage';
import { PagosListPage } from './pages/ListPage';
import { NuevoPagoPage } from './pages/NewPage';

export const pagosRoutes: RouteObject[] = [
  { path: 'pagos', element: <PagosListPage /> },
  { path: 'pagos/nueva', element: <NuevoPagoPage /> },
  { path: 'pagos/:id', element: <PagoDetailPage /> },
];
