import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChartBar, LucideHistory } from '@lucide/angular';
import { Estado, ReporteResumen } from '../../interfaces/reporte.interface';
import { EstadoBadge } from '../estado-badge/estado-badge';
import { ESTADOS } from '../estado-badge/estados';

/** Resumen de los reportes del ciudadano; usa la lista que ya cargó «Mis reportes». */
@Component({
  selector: 'app-dashboard-ciudadano',
  imports: [DatePipe, RouterLink, EstadoBadge, LucideChartBar, LucideHistory],
  templateUrl: './dashboard-ciudadano.html',
})
export class DashboardCiudadano {
  readonly reportes = input.required<ReporteResumen[]>();

  protected readonly total = computed(() => this.reportes().length);
  /** Los 5 estados siempre presentes, con su cantidad y su porcentaje del total. */
  protected readonly conteos = computed(() => {
    const cantidades = new Map<Estado, number>();
    for (const r of this.reportes()) cantidades.set(r.estado, (cantidades.get(r.estado) ?? 0) + 1);
    const total = this.total();
    return ESTADOS.map(e => {
      const cantidad = cantidades.get(e.valor) ?? 0;
      return { ...e, cantidad, porcentaje: total ? Math.round((cantidad / total) * 1000) / 10 : 0 };
    });
  });
  /** El resumen de la sección 7 no trae la fecha de cada cambio: se muestran los 3 reportes más recientes. */
  protected readonly ultimos = computed(() =>
    [...this.reportes()].sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion) || b.id - a.id).slice(0, 3));
}
