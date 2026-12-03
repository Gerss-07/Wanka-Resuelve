import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChartBar, LucideCircleCheck, LucideCircleX, LucideClock, LucideInbox, LucideMapPin, LucideWrench } from '@lucide/angular';
import { Catalogo } from '../../interfaces/catalogo.interface';
import { ReporteResumen } from '../../interfaces/reporte.interface';

export interface Barra { nombre: string; cantidad: number; porcentaje: number }

/** Agrupa por categoría o distrito; el ancho de cada barra es relativo a la más larga. */
function barras(reportes: ReporteResumen[], clave: (r: ReporteResumen) => Catalogo): Barra[] {
  const grupos = new Map<string, number>();
  for (const r of reportes) { const nombre = clave(r).nombre; grupos.set(nombre, (grupos.get(nombre) ?? 0) + 1); }
  const maximo = Math.max(0, ...grupos.values());
  return [...grupos.entries()]
    .map(([nombre, cantidad]) => ({ nombre, cantidad, porcentaje: maximo ? Math.round((cantidad / maximo) * 100) : 0 }))
    .sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre));
}

/** Resumen de la bandeja sin filtros (los datos los pasa BandejaOperador; sin peticiones nuevas). */
@Component({
  selector: 'app-dashboard-operador',
  imports: [DatePipe, RouterLink, LucideInbox, LucideWrench, LucideCircleCheck, LucideCircleX, LucideChartBar, LucideMapPin, LucideClock],
  templateUrl: './dashboard-operador.html',
})
export class DashboardOperador {
  readonly reportes = input.required<ReporteResumen[]>();

  private readonly contar = (...estados: ReporteResumen['estado'][]) => computed(() => this.reportes().filter(r => estados.includes(r.estado)).length);
  protected readonly pendientes = this.contar('RECIBIDO');
  protected readonly enProceso = this.contar('ASIGNADO', 'EN_ATENCION');
  protected readonly solucionados = this.contar('CERRADO');
  protected readonly rechazados = this.contar('RECHAZADO');
  protected readonly porCategoria = computed(() => barras(this.reportes(), r => r.categoria));
  protected readonly porDistrito = computed(() => barras(this.reportes(), r => r.distrito));
  /** Los 5 RECIBIDO que más tiempo llevan esperando. */
  protected readonly masAntiguos = computed(() => this.reportes()
    .filter(r => r.estado === 'RECIBIDO')
    .sort((a, b) => a.fechaCreacion.localeCompare(b.fechaCreacion) || a.id - b.id)
    .slice(0, 5));
}
