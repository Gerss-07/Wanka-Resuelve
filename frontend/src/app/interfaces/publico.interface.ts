import { CategoriaApi, Catalogo, DistritoApi } from './catalogo.interface';
import { Estado } from './reporte.interface';

/** Solo estados ya revisados por el operador (sección 7, F7). */
export type EstadoPublico = 'ASIGNADO' | 'EN_ATENCION' | 'CERRADO';

// Espejo de la sección 7 (snake_case). Nunca trae datos del ciudadano ni coordenadas.
export interface ReportePublicoApi {
  codigo: string; categoria: { nombre: string }; distrito: { nombre: string };
  referencia: string; estado: EstadoPublico; fecha_creacion: string; foto_url: string | null;
}
export interface ReportePublicoDetalleApi extends ReportePublicoApi { descripcion: string; fotos: string[] }
export interface ResumenPublicoApi { totales: Record<Estado, number>; recientes: ReportePublicoApi[] }
export interface PaginaPublicaApi { total: number; pagina: number; por_pagina: number; reportes: ReportePublicoApi[] }
export interface CatalogosPublicosApi { categorias: CategoriaApi[]; distritos: DistritoApi[] }

// Modelos de la app (camelCase). Las URL de fotos ya vienen completas.
export interface ReportePublico {
  codigo: string; categoria: string; distrito: string; referencia: string;
  estado: EstadoPublico; fechaCreacion: string; fotoUrl: string | null;
}
export interface ReportePublicoDetalle extends ReportePublico { descripcion: string; fotos: string[] }
export interface ResumenPublico { totales: Record<Estado, number>; recientes: ReportePublico[] }
export interface PaginaPublica { total: number; pagina: number; porPagina: number; reportes: ReportePublico[] }
export interface CatalogosPublicos { categorias: Catalogo[]; distritos: Catalogo[] }
/** '' significa «sin filtro». */
export interface FiltrosPublicos { estado: EstadoPublico | ''; idCategoria: string; idDistrito: string; pagina: number; porPagina: number }
