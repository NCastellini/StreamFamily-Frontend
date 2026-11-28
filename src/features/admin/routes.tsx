import type { RouteObject } from 'react-router-dom';
import { PlaceholderPage } from '@/app/PlaceholderPage';
import { CategoriasListPage } from './categorias/pages/ListPage';

/**
 * Rutas de la feature admin (Román).
 */
export const adminRoutes: RouteObject[] = [
  { path: 'admin/metricas', element: <PlaceholderPage title="Métricas" owner="Román" /> },
  { path: 'admin/usuarios', element: <PlaceholderPage title="Usuarios" owner="Román" /> },
  { path: 'admin/categorias', element: <CategoriasListPage /> },
];
