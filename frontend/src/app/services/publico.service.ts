import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CatalogosPublicos, CatalogosPublicosApi, FiltrosPublicos, PaginaPublica, PaginaPublicaApi, ReportePublico,
  ReportePublicoApi, ReportePublicoDetalle, ReportePublicoDetalleApi, ResumenPublico, ResumenPublicoApi,
} from '../interfaces/publico.interface';

/** Consulta pública sin sesión (F7). Sin sesión, el interceptor no agrega el token. */
@Injectable({ providedIn: 'root' })
export class PublicoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/publico`;

  private foto(url: string): string { return new URL(url, environment.apiUrl).href; }
  private desdeApi(r: ReportePublicoApi): ReportePublico {
    return {
      codigo: r.codigo, categoria: r.categoria.nombre, distrito: r.distrito.nombre, referencia: r.referencia,
      estado: r.estado, fechaCreacion: r.fecha_creacion, fotoUrl: r.foto_url ? this.foto(r.foto_url) : null,
    };
  }
  private detalleDesdeApi(r: ReportePublicoDetalleApi): ReportePublicoDetalle {
    return { ...this.desdeApi(r), descripcion: r.descripcion, fotos: r.fotos.map(f => this.foto(f)) };
  }
  /** Solo viajan los filtros con valor; la página y su tamaño siempre. */
  private haciaApi(f: FiltrosPublicos): HttpParams {
    let params = new HttpParams().set('pagina', f.pagina).set('por_pagina', f.porPagina);
    if (f.estado) params = params.set('estado', f.estado);
    if (f.idCategoria) params = params.set('id_categoria', f.idCategoria);
    if (f.idDistrito) params = params.set('id_distrito', f.idDistrito);
    return params;
  }

  async resumen(limite = 6): Promise<ResumenPublico> {
    const r = await firstValueFrom(this.http.get<ResumenPublicoApi>(`${this.url}/resumen`, { params: { limite } }));
    return { totales: r.totales, recientes: r.recientes.map(x => this.desdeApi(x)) };
  }
  async catalogos(): Promise<CatalogosPublicos> {
    const r = await firstValueFrom(this.http.get<CatalogosPublicosApi>(`${this.url}/catalogos`));
    return {
      categorias: r.categorias.map(c => ({ id: c.id_categoria, nombre: c.nombre })),
      distritos: r.distritos.map(d => ({ id: d.id_distrito, nombre: d.nombre })),
    };
  }
  async listar(filtros: FiltrosPublicos): Promise<PaginaPublica> {
    const r = await firstValueFrom(this.http.get<PaginaPublicaApi>(`${this.url}/reportes`, { params: this.haciaApi(filtros) }));
    return { total: r.total, pagina: r.pagina, porPagina: r.por_pagina, reportes: r.reportes.map(x => this.desdeApi(x)) };
  }
  async detalle(codigo: string): Promise<ReportePublicoDetalle> {
    const r = await firstValueFrom(this.http.get<ReportePublicoDetalleApi>(`${this.url}/reportes/${encodeURIComponent(codigo.trim())}`));
    return this.detalleDesdeApi(r);
  }
}
