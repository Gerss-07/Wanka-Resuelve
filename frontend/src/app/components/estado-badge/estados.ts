import { Estado } from '../../interfaces/reporte.interface';

/** Los 5 estados en el orden del ciclo de vida, con su nombre visible y su clase de color. */
export const ESTADOS: readonly { valor: Estado; nombre: string; clase: string }[] = [
  { valor: 'RECIBIDO', nombre: 'Recibido', clase: 'estado-recibido' },
  { valor: 'ASIGNADO', nombre: 'Asignado', clase: 'estado-asignado' },
  { valor: 'EN_ATENCION', nombre: 'En atención', clase: 'estado-en-atencion' },
  { valor: 'CERRADO', nombre: 'Cerrado', clase: 'estado-cerrado' },
  { valor: 'RECHAZADO', nombre: 'Rechazado', clase: 'estado-rechazado' },
];
