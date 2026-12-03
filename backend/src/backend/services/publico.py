"""Consulta pública (F7): arma las respuestas sin datos personales ni coordenadas."""

from backend.repositories.catalogos import CatalogoRepository
from backend.repositories.fotos import FotoRepository
from backend.repositories.reportes import ReportePublicoRepository
from backend.schemas.catalogos import Categoria, Distrito
from backend.schemas.publico import (
    CatalogosPublicos, FiltrosPublicos, NombreCatalogo, PaginaPublica, ReportePublico, ReportePublicoDetalle,
    ResumenPublico, TotalesPorEstado,
)
from backend.services.exceptions import NoEncontrado
from backend.services.fotos import FotoService


MENSAJE_NO_PUBLICO = "Reporte no encontrado"


class PublicoService:
    def __init__(self, repository: ReportePublicoRepository, fotos: FotoRepository, catalogos: CatalogoRepository):
        self.repository = repository
        self.fotos = fotos
        self.catalogos = catalogos

    def catalogos_publicos(self) -> CatalogosPublicos:
        return CatalogosPublicos(
            categorias=[Categoria(**c) for c in self.catalogos.listar_categorias()],
            distritos=[Distrito(**d) for d in self.catalogos.listar_distritos()],
        )

    def resumen(self, limite: int) -> ResumenPublico:
        filas = self.repository.listar(None, None, None, limite)
        return ResumenPublico(
            totales=TotalesPorEstado(**self.repository.contar_por_estado()),
            recientes=[self._publico(f) for f in filas],
        )

    def listar(self, filtros: FiltrosPublicos) -> PaginaPublica:
        criterios = (filtros.estado, filtros.id_categoria, filtros.id_distrito)
        desplazamiento = (filtros.pagina - 1) * filtros.por_pagina
        filas = self.repository.listar(*criterios, filtros.por_pagina, desplazamiento)
        return PaginaPublica(
            total=self.repository.contar(*criterios),
            pagina=filtros.pagina,
            por_pagina=filtros.por_pagina,
            reportes=[self._publico(f) for f in filas],
        )

    def detalle(self, codigo: str) -> ReportePublicoDetalle:
        fila = self.repository.obtener_por_codigo(codigo.strip())
        if fila is None:
            # No existe o aún no es público (RECIBIDO o RECHAZADO): mismo 404.
            raise NoEncontrado(MENSAJE_NO_PUBLICO)
        fotos = [FotoService.url_publica(f["ruta_relativa"]) for f in self.fotos.listar_por_reporte(fila["id_reporte"])]
        return ReportePublicoDetalle(**self._publico(fila).model_dump(), descripcion=fila["descripcion"], fotos=fotos)

    @staticmethod
    def _publico(fila: dict) -> ReportePublico:
        """Solo campos públicos: el id interno se usa para las fotos y nunca sale."""
        return ReportePublico(
            codigo=fila["codigo"],
            categoria=NombreCatalogo(nombre=fila["categoria_nombre"]),
            distrito=NombreCatalogo(nombre=fila["distrito_nombre"]),
            referencia=fila["referencia"],
            estado=fila["estado"],
            fecha_creacion=fila["fecha_creacion"],
            foto_url=FotoService.url_publica(fila["foto_ruta"]) if fila["foto_ruta"] else None,
        )
