import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { LucideChevronLeft, LucideChevronRight, LucideRotateCcw, LucideSearch } from '@lucide/angular';
import { Catalogo } from '../../interfaces/catalogo.interface';
import { EstadoPublico, FiltrosPublicos, PaginaPublica } from '../../interfaces/publico.interface';
import { mensajeError } from '../../services/alerta.service';
import { PublicoService } from '../../services/publico.service';
import { Footer } from '../../components/footer/footer';
import { Header } from '../../components/header/header';
import { TarjetaPublica } from '../../components/tarjeta-publica/tarjeta-publica';

const POR_PAGINA = 12;
interface ModeloFiltros { estado: EstadoPublico | ''; id_categoria: string; id_distrito: string }
const SIN_FILTROS: ModeloFiltros = { estado: '', id_categoria: '', id_distrito: '' };

/** /reportes-publicos: lista pública con filtros y paginación (F7, sin sesión ni guards). */
@Component({
  selector: 'app-reportes-publicos',
  imports: [FormField, Header, Footer, TarjetaPublica, LucideSearch, LucideRotateCcw, LucideChevronLeft, LucideChevronRight],
  templateUrl: './reportes-publicos.html',
  styleUrl: './reportes-publicos.css',
})
export class ReportesPublicos {
  private readonly publico = inject(PublicoService);
  protected readonly estados: { valor: EstadoPublico; nombre: string }[] = [
    { valor: 'ASIGNADO', nombre: 'Asignado' }, { valor: 'EN_ATENCION', nombre: 'En atención' }, { valor: 'CERRADO', nombre: 'Cerrado' },
  ];
  protected readonly categorias = signal<Catalogo[]>([]);
  protected readonly distritos = signal<Catalogo[]>([]);
  protected readonly pagina = signal<PaginaPublica | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal('');
  private aplicados: ModeloFiltros = { ...SIN_FILTROS };

  protected readonly modelo = signal<ModeloFiltros>({ ...SIN_FILTROS });
  protected readonly formulario = form(this.modelo);

  protected readonly totalPaginas = computed(() => {
    const p = this.pagina();
    return p ? Math.max(1, Math.ceil(p.total / p.porPagina)) : 1;
  });
  protected readonly hayFiltros = computed(() => Object.values(this.modelo()).some(Boolean));

  constructor() {
    void this.cargarCatalogos();
    void this.ir(1);
  }

  private async cargarCatalogos(): Promise<void> {
    try {
      const { categorias, distritos } = await this.publico.catalogos();
      this.categorias.set(categorias);
      this.distritos.set(distritos);
    } catch { /* sin catálogos se puede filtrar por estado */ }
  }

  protected filtrar(evento: Event): void {
    evento.preventDefault();
    this.aplicados = { ...this.modelo() };
    void this.ir(1);
  }

  protected limpiar(): void {
    this.formulario().reset({ ...SIN_FILTROS });
    this.aplicados = { ...SIN_FILTROS };
    void this.ir(1);
  }

  protected async ir(numero: number): Promise<void> {
    const filtros: FiltrosPublicos = {
      estado: this.aplicados.estado, idCategoria: this.aplicados.id_categoria, idDistrito: this.aplicados.id_distrito,
      pagina: numero, porPagina: POR_PAGINA,
    };
    this.cargando.set(true);
    this.error.set('');
    try { this.pagina.set(await this.publico.listar(filtros)); }
    catch (e) { this.error.set(mensajeError(e)); }
    finally { this.cargando.set(false); }
  }
}
