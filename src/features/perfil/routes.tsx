import type { RouteObject } from 'react-router-dom';
import { PerfilPage } from './pages/PerfilPage';

/**
 * Rutas de la feature perfil (Román).
 */
export const perfilRoutes: RouteObject[] = [{ path: 'perfil', element: <PerfilPage /> }];
