import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { PublicoService } from './publico.service';

describe('PublicoService', () => {
  it('arma los parámetros de la paginación y omite los filtros vacíos', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const servicio = TestBed.inject(PublicoService);
    const http = TestBed.inject(HttpTestingController);

    const promesa = servicio.listar({ estado: 'CERRADO', idCategoria: '', idDistrito: '3', pagina: 2, porPagina: 12 });
    const peticion = http.expectOne(r => r.url === `${environment.apiUrl}/publico/reportes`);
    const params = peticion.request.params;
    expect(params.keys().sort()).toEqual(['estado', 'id_distrito', 'pagina', 'por_pagina']);
    expect([params.get('pagina'), params.get('por_pagina'), params.get('estado'), params.get('id_distrito')]).toEqual(['2', '12', 'CERRADO', '3']);
    expect(peticion.request.headers.has('Authorization')).toBe(false);
    peticion.flush({ total: 13, pagina: 2, por_pagina: 12, reportes: [{ codigo: 'WR-2026-000013', categoria: { nombre: 'Pistas' }, distrito: { nombre: 'Chilca' }, referencia: 'Jr. Real', estado: 'CERRADO', fecha_creacion: '2026-11-26T15:04:00', foto_url: '/uploads/reportes/a.jpg' }] });
    await expect(promesa).resolves.toMatchObject({ total: 13, pagina: 2, porPagina: 12, reportes: [{ codigo: 'WR-2026-000013', categoria: 'Pistas', fotoUrl: `${environment.apiUrl}/uploads/reportes/a.jpg` }] });
    http.verify();
  });
});
