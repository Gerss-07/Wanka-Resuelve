import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowRight, LucideCircleCheck, LucideInbox, LucideSearch, LucideWrench } from '@lucide/angular';
import { ResumenPublico } from '../../interfaces/publico.interface';
import { mensajeError } from '../../services/alerta.service';
import { PublicoService } from '../../services/publico.service';
import { TarjetaPublica } from '../tarjeta-publica/tarjeta-publica';

export const MENSAJE_CODIGO = 'Escribe el código de tu reporte, por ejemplo WR-2026-000005';

/** Sección «Reportes recientes de la ciudad» de la portada (F7, sin sesión). */
@Component({
  selector: 'app-recientes-publicos',
  imports: [FormField, RouterLink, TarjetaPublica, LucideArrowRight, LucideInbox, LucideWrench, LucideCircleCheck, LucideSearch],
  templateUrl: './recientes-publicos.html',
  styleUrl: './recientes-publicos.css',
})
export class RecientesPublicos {
  private readonly publico = inject(PublicoService);
  private readonly router = inject(Router);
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

  protected readonly consulta = signal({ codigo: '' });
  protected readonly formulario = form(this.consulta, (esquema) => {
    required(esquema.codigo, { message: MENSAJE_CODIGO });
    maxLength(esquema.codigo, 20, { message: MENSAJE_CODIGO });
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

  protected consultar(evento: Event): void {
    evento.preventDefault();
    const codigo = this.consulta().codigo.trim();
    if (this.formulario().invalid() || !codigo) { this.formulario().markAsTouched(); return; }
    void this.router.navigate(['/reportes-publicos', codigo.toUpperCase()]);
  }
}
