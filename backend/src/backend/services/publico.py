"""Consulta pública (F7): arma las respuestas sin datos personales ni coordenadas."""

from backend.repositories.catalogos import CatalogoRepository
from backend.repositories.reportes import ReportePublicoRepository
from backend.schemas.catalogos import Categoria, Distrito
from backend.schemas.publico import (
    CatalogosPublicos, FiltrosPublicos, NombreCatalogo, PaginaPublica, ReportePublico,
    ResumenPublico, TotalesPorEstado,
)
from backend.services.fotos import FotoService


class PublicoService:
    def __init__(self, repository: ReportePublicoRepository, catalogos: CatalogoRepository):
        self.repository = repository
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

    @staticmethod
    def _publico(fila: dict) -> ReportePublico:
        """Solo campos públicos: sin código, datos del ciudadano ni coordenadas."""
        return ReportePublico(
            categoria=NombreCatalogo(nombre=fila["categoria_nombre"]),
            distrito=NombreCatalogo(nombre=fila["distrito_nombre"]),
            referencia=fila["referencia"],
            estado=fila["estado"],
            fecha_creacion=fila["fecha_creacion"],
            foto_url=FotoService.url_publica(fila["foto_ruta"]) if fila["foto_ruta"] else None,
        )
