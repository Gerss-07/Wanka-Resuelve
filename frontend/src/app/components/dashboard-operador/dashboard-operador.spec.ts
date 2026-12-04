import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReporteResumen } from '../../interfaces/reporte.interface';
import { DashboardOperador } from './dashboard-operador';

const reporte = (id: number, estado: ReporteResumen['estado'], fecha: string, categoria = 'Pistas', distrito = 'Huancayo'): ReporteResumen => ({
  id, codigo: `WR-2026-00000${id}`, ciudadano: 'Ana', categoria: { id: 1, nombre: categoria }, distrito: { id: 1, nombre: distrito },
  estado, prioridad: null, fechaCreacion: fecha,
});

describe('DashboardOperador', () => {
  it('cuenta por grupo, agrupa por categoría y distrito y ordena los recibidos más antiguos', async () => {
    await TestBed.configureTestingModule({ imports: [DashboardOperador], providers: [provideRouter([])] }).compileComponents();
    const fixture = TestBed.createComponent(DashboardOperador);
    fixture.componentRef.setInput('reportes', [
      reporte(1, 'RECIBIDO', '2026-11-05T10:00:00'),
      reporte(2, 'RECIBIDO', '2026-11-01T10:00:00', 'Parques', 'Chilca'),
      reporte(3, 'ASIGNADO', '2026-11-02T10:00:00'),
      reporte(4, 'EN_ATENCION', '2026-11-03T10:00:00', 'Parques', 'El Tambo'),
      reporte(5, 'CERRADO', '2026-11-04T10:00:00'),
      reporte(6, 'RECHAZADO', '2026-11-06T10:00:00'),
    ]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const cifra = (clave: string) => el.querySelector(`[data-conteo="${clave}"]`)!.textContent!.trim();
    expect([cifra('pendientes'), cifra('en-proceso'), cifra('solucionados'), cifra('rechazados')]).toEqual(['2', '2', '1', '1']);
    const c = fixture.componentInstance as any;
    expect(c.porCategoria()).toEqual([{ nombre: 'Pistas', cantidad: 4, porcentaje: 100 }, { nombre: 'Parques', cantidad: 2, porcentaje: 50 }]);
    expect(c.porDistrito().map((b: { nombre: string; cantidad: number }) => [b.nombre, b.cantidad])).toEqual([['Huancayo', 4], ['Chilca', 1], ['El Tambo', 1]]);
    expect(Array.from(el.querySelectorAll('.antiguos a'), a => a.getAttribute('href'))).toEqual(['/operador/reportes/2', '/operador/reportes/1']);
  });
});
