import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { LucideImage, LucideMapPin } from '@lucide/angular';
import { ReportePublico } from '../../interfaces/publico.interface';
import { EstadoBadge } from '../estado-badge/estado-badge';

/** Tarjeta de un reporte público: sin código, datos del ciudadano ni coordenadas; no enlaza a un detalle. */
@Component({
  selector: 'app-tarjeta-publica',
  imports: [DatePipe, EstadoBadge, LucideImage, LucideMapPin],
  templateUrl: './tarjeta-publica.html',
  styleUrl: './tarjeta-publica.css',
})
export class TarjetaPublica {
  readonly reporte = input.required<ReportePublico>();
}
