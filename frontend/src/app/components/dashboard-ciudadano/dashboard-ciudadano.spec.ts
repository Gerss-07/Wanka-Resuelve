import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReporteResumen } from '../../interfaces/reporte.interface';
import { DashboardCiudadano } from './dashboard-ciudadano';

const reporte = (id: number, estado: ReporteResumen['estado'], fecha: string): ReporteResumen => ({
  id, codigo: `WR-2026-00000${id}`, ciudadano: 'Ana', categoria: { id: 1, nombre: 'Pistas' }, distrito: { id: 1, nombre: 'Huancayo' },
  estado, prioridad: null, fechaCreacion: fecha,
});

describe('DashboardCiudadano', () => {
  it('cuenta por estado, calcula porcentajes y muestra los 3 más recientes', async () => {
    await TestBed.configureTestingModule({ imports: [DashboardCiudadano], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(DashboardCiudadano);
    fixture.componentRef.setInput('reportes', [
      reporte(1, 'RECIBIDO', '2026-11-01T10:00:00'), reporte(2, 'RECIBIDO', '2026-11-05T10:00:00'),
      reporte(3, 'CERRADO', '2026-11-03T10:00:00'), reporte(4, 'RECHAZADO', '2026-11-04T10:00:00'),
    ]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const cifra = (clave: string) => el.querySelector(`[data-conteo="${clave}"]`)!.textContent!.trim();
    expect(cifra('TOTAL')).toBe('4');
    expect(cifra('RECIBIDO')).toBe('2');
    expect(cifra('ASIGNADO')).toBe('0');
    expect(cifra('CERRADO')).toBe('1');
    expect(cifra('RECHAZADO')).toBe('1');
    const c = fixture.componentInstance as any;
    expect(c.conteos().find((e: { valor: string }) => e.valor === 'RECIBIDO').porcentaje).toBe(50);
    expect(Array.from(el.querySelectorAll('.movimientos a'), a => a.textContent)).toEqual(['WR-2026-000002', 'WR-2026-000004', 'WR-2026-000003']);
  });
});
