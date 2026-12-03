import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideImage, LucideMapPin } from '@lucide/angular';
import { ReportePublico } from '../../interfaces/publico.interface';
import { EstadoBadge } from '../estado-badge/estado-badge';

/** Tarjeta de un reporte público: sin datos del ciudadano ni coordenadas. */
@Component({
  selector: 'app-tarjeta-publica',
  imports: [DatePipe, RouterLink, EstadoBadge, LucideImage, LucideMapPin],
  templateUrl: './tarjeta-publica.html',
  styleUrl: './tarjeta-publica.css',
})
export class TarjetaPublica {
  readonly reporte = input.required<ReportePublico>();
}
