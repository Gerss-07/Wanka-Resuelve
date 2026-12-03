import { Component, computed, input } from '@angular/core';
import { LucideCircleCheck, LucideCircleX, LucideInbox, LucideUserCheck, LucideWrench } from '@lucide/angular';
import { Estado } from '../../interfaces/reporte.interface';
import { ESTADOS } from './estados';

/** Etiqueta de estado con el color de la paleta global (styles.css) y un ícono por estado. */
@Component({
  selector: 'app-estado-badge',
  imports: [LucideInbox, LucideUserCheck, LucideWrench, LucideCircleCheck, LucideCircleX],
  template: `<span class="badge" [class]="info().clase" [attr.data-estado]="estado()">
    @switch (estado()) {
      @case ('RECIBIDO') { <svg lucideInbox aria-hidden="true" [size]="13"></svg> }
      @case ('ASIGNADO') { <svg lucideUserCheck aria-hidden="true" [size]="13"></svg> }
      @case ('EN_ATENCION') { <svg lucideWrench aria-hidden="true" [size]="13"></svg> }
      @case ('CERRADO') { <svg lucideCircleCheck aria-hidden="true" [size]="13"></svg> }
      @case ('RECHAZADO') { <svg lucideCircleX aria-hidden="true" [size]="13"></svg> }
    }
    {{ info().nombre }}</span>`,
  styles: [`
    .badge { display:inline-flex; align-items:center; gap:.3rem; background:var(--estado-fondo, #eaf1ff); color:var(--estado-texto, #1749a3);
      border:1px solid color-mix(in srgb, var(--estado, #235ac8) 25%, transparent); border-radius:2rem; padding:.22rem .6rem;
      font-size:.74rem; font-weight:800; white-space:nowrap; }
  `],
})
export class EstadoBadge {
  readonly estado = input.required<Estado>();
  protected readonly info = computed(() => ESTADOS.find(e => e.valor === this.estado()) ?? ESTADOS[0]);
}
