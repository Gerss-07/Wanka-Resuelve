import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideImage, LucideMapPin } from '@lucide/angular';
import { ReportePublicoDetalle } from '../../interfaces/publico.interface';
import { mensajeError } from '../../services/alerta.service';
import { PublicoService } from '../../services/publico.service';
import { EstadoBadge } from '../../components/estado-badge/estado-badge';
import { Footer } from '../../components/footer/footer';
import { Header } from '../../components/header/header';

export const MENSAJE_NO_PUBLICO = 'No encontramos un reporte público con ese código';

/** /reportes-publicos/:codigo: detalle público (sin datos del ciudadano, coordenadas ni historial). */
@Component({
  selector: 'app-reporte-publico',
  imports: [DatePipe, RouterLink, Header, Footer, EstadoBadge, LucideArrowLeft, LucideImage, LucideMapPin],
  templateUrl: './reporte-publico.html',
  styleUrl: './reporte-publico.css',
})
export class ReportePublico {
  private readonly publico = inject(PublicoService);
  protected readonly codigo = inject(ActivatedRoute).snapshot.paramMap.get('codigo') ?? '';
  protected readonly reporte = signal<ReportePublicoDetalle | null>(null);
  protected readonly cargando = signal(true);
  protected readonly noEncontrado = signal(false);
  protected readonly error = signal('');

  constructor() { void this.cargar(); }

  protected async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    this.noEncontrado.set(false);
    try { this.reporte.set(await this.publico.detalle(this.codigo)); }
    catch (e) {
      if (e instanceof HttpErrorResponse && e.status === 404) this.noEncontrado.set(true);
      else this.error.set(mensajeError(e));
    } finally { this.cargando.set(false); }
  }
}
