import type { RouteObject } from 'react-router-dom';
import { PlaceholderPage } from '@/app/PlaceholderPage';
import { CategoriaDetailPage } from './categorias/pages/DetailPage';
import { CategoriasListPage } from './categorias/pages/ListPage';
import { CategoriaNewPage } from './categorias/pages/NewPage';
import { UsuariosListPage } from './usuarios/pages/ListPage';
import { UsuarioDetailPage } from './usuarios/pages/DetailPage';
import { UsuarioNewPage } from './usuarios/pages/NewPage';

/**
 * Rutas de la feature admin (Román).
 */
export const adminRoutes: RouteObject[] = [
  { path: 'admin/metricas', element: <PlaceholderPage title="Métricas" owner="Román" /> },
  { path: 'admin/usuarios', element: <UsuariosListPage /> },
  { path: 'admin/usuarios/nueva', element: <UsuarioNewPage /> },
  { path: 'admin/usuarios/:id', element: <UsuarioDetailPage /> },
  { path: 'admin/categorias', element: <CategoriasListPage /> },
  { path: 'admin/categorias/nueva', element: <CategoriaNewPage /> },
  { path: 'admin/categorias/:id', element: <CategoriaDetailPage /> },
];
