import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideEye, LucideFilePlus, LucidePlus, LucideRotateCcw, LucideSearch } from '@lucide/angular';
import { EstadoBadge } from '../estado-badge/estado-badge';
import { DashboardCiudadano } from '../dashboard-ciudadano/dashboard-ciudadano';
import { BuscadorCodigo, coincideCodigo } from '../buscador-codigo/buscador-codigo';
import { ReporteResumen } from '../../interfaces/reporte.interface';
import { ReporteService } from '../../services/reporte.service';
import { AlertaService } from '../../services/alerta.service';

@Component({
  selector: 'app-mis-reportes',
  imports: [DatePipe, RouterLink, EstadoBadge, LucidePlus, LucideFilePlus, LucideEye, LucideRotateCcw, LucideSearch, DashboardCiudadano, BuscadorCodigo],
  templateUrl: './mis-reportes.html',
})
export class MisReportes {
  private api = inject(ReporteService); private alertas = inject(AlertaService);
  protected reportes = signal<ReporteResumen[]>([]); protected cargando = signal(true); protected error = signal(''); protected eliminando = signal<number | null>(null);
  /** Búsqueda por código sobre los reportes ya cargados (sin nuevas peticiones). */
  protected readonly busqueda = signal('');
  protected readonly visibles = computed(() =>
    [...this.reportes()]
      .filter(r => coincideCodigo(r.codigo, this.busqueda()))
      .sort((a, b) => b.fechaCreacion.localeCompare(a.fechaCreacion) || b.id - a.id));
  constructor() { void this.cargar(); }
  protected async cargar(): Promise<void> {
    this.cargando.set(true); this.error.set('');
    try { this.reportes.set(await this.api.listar()); } catch (e) { this.error.set(this.alertas.errorHttp(e)); }
    finally { this.cargando.set(false); }
  }
  protected async eliminar(reporte: ReporteResumen): Promise<void> {
    if (this.eliminando() !== null || reporte.estado !== 'RECIBIDO') return;
    this.eliminando.set(reporte.id);
    try {
      const confirmado = await this.alertas.confirmar('¿Seguro que quieres eliminarlo?', `El reporte ${reporte.codigo} y sus fotos se borrarán. Esta acción no se puede deshacer.`);
      if (!confirmado) return;
      await this.api.eliminar(reporte.id);
      this.reportes.update(reportes => reportes.filter(r => r.id !== reporte.id));
      void this.alertas.exito('Reporte eliminado', `${reporte.codigo} se eliminó correctamente.`);
      await this.cargar();
    }
    catch (e) { this.alertas.errorHttp(e); await this.cargar(); }
    finally { this.eliminando.set(null); }
  }
}
