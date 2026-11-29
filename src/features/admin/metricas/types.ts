export interface Metricas {
  totalUsuarios: number;
  totalGrupos: number;
  suscripcionesActivas: number;
  plataformasMasContratadas: { nombre: string; cantidad: number }[];
  gastoPromedioPorUsuario: number;
  monedaReferencia: 'ARS';
  periodo: 'mensual';
  cotizacionUsdArs: number;
}
