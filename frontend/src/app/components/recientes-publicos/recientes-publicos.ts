import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideCircleCheck, LucideInbox, LucideWrench } from '@lucide/angular';
import { ResumenPublico } from '../../interfaces/publico.interface';
import { mensajeError } from '../../services/alerta.service';
import { PublicoService } from '../../services/publico.service';
import { TarjetaPublica } from '../tarjeta-publica/tarjeta-publica';

/** Sección «Reportes recientes de la ciudad» de la portada (F7, sin sesión). */
@Component({
  selector: 'app-recientes-publicos',
  imports: [RouterLink, TarjetaPublica, LucideArrowRight, LucideInbox, LucideWrench, LucideCircleCheck],
  templateUrl: './recientes-publicos.html',
  styleUrl: './recientes-publicos.css',
})
export class RecientesPublicos {
  private readonly publico = inject(PublicoService);
  protected readonly resumen = signal<ResumenPublico | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  protected readonly cifras = computed(() => {
    const t = this.resumen()?.totales;
    return {
      recibidos: t?.RECIBIDO ?? 0,
      enAtencion: (t?.ASIGNADO ?? 0) + (t?.EN_ATENCION ?? 0),
      solucionados: t?.CERRADO ?? 0,
    };
  });

  constructor() {
    // La portada se prerenderiza: los datos se piden solo en el navegador.
    afterNextRender(() => void this.cargar());
  }

  protected async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try { this.resumen.set(await this.publico.resumen(6)); }
    catch (e) { this.error.set(mensajeError(e)); }
    finally { this.cargando.set(false); }
  }
}
