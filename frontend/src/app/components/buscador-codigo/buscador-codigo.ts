import { Component, effect, input, linkedSignal, model } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { LucideSearch, LucideX } from '@lucide/angular';

/**
 * ¿El código coincide con lo buscado? Sin distinguir mayúsculas y por coincidencia parcial.
 * Si solo se escriben dígitos, se comparan con el número final del código
 * (así «5» o «000005» encuentran WR-2026-000005 sin coincidir con el año).
 */
export function coincideCodigo(codigo: string, termino: string): boolean {
  const buscado = termino.trim().toUpperCase();
  if (!buscado) return true;
  const completo = codigo.toUpperCase();
  if (/^\d+$/.test(buscado)) {
    const numero = completo.slice(completo.lastIndexOf('-') + 1);
    return numero.includes(buscado) || String(Number(numero)).includes(String(Number(buscado)));
  }
  return completo.includes(buscado);
}

/** Buscador por código con Signal Forms; el término se comparte con el padre mediante model(). */
@Component({
  selector: 'app-buscador-codigo',
  imports: [FormField, LucideSearch, LucideX],
  templateUrl: './buscador-codigo.html',
  styleUrl: './buscador-codigo.css',
})
export class BuscadorCodigo {
  readonly termino = model('');
  readonly etiqueta = input('Buscar por código');
  protected readonly modelo = linkedSignal(() => ({ codigo: this.termino() }));
  protected readonly formulario = form(this.modelo, (esquema) => {
    maxLength(esquema.codigo, 20, { message: 'El código tiene como máximo 20 caracteres' });
  });

  constructor() {
    effect(() => this.termino.set(this.modelo().codigo));
  }

  protected limpiar(): void {
    this.termino.set('');
  }
}
