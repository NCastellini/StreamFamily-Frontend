import type { RouteObject } from 'react-router-dom';
import { AlertaDetailPage } from './pages/DetailPage';
import { AlertasListPage } from './pages/ListPage';
import { NuevaAlertaPage } from './pages/NewPage';

export const alertasRoutes: RouteObject[] = [
  { path: 'alertas', element: <AlertasListPage /> },
  { path: 'alertas/nueva', element: <NuevaAlertaPage /> },
  { path: 'alertas/:id', element: <AlertaDetailPage /> },
];
