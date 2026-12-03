"""Contratos de la consulta pública (F7, sección 7).

Privacidad: ninguna salida incluye nombre, correo ni id del ciudadano, coordenadas ni
historial, y solo se publican reportes ya revisados (ASIGNADO, EN_ATENCION o CERRADO).
"""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from backend.schemas.catalogos import Categoria, Distrito


EstadoPublico = Literal["ASIGNADO", "EN_ATENCION", "CERRADO"]
ESTADOS_PUBLICOS: tuple[str, ...] = ("ASIGNADO", "EN_ATENCION", "CERRADO")

LIMITE_RESUMEN_MAXIMO = 12
LIMITE_RESUMEN_POR_DEFECTO = 6
POR_PAGINA_MAXIMO = 24
POR_PAGINA_POR_DEFECTO = 12


class NombreCatalogo(BaseModel):
    nombre: str


class ReportePublico(BaseModel):
    codigo: str
    categoria: NombreCatalogo
    distrito: NombreCatalogo
    referencia: str
    estado: EstadoPublico
    fecha_creacion: datetime
    foto_url: str | None


class ReportePublicoDetalle(ReportePublico):
    descripcion: str
    fotos: list[str]


class TotalesPorEstado(BaseModel):
    """Conteos agregados de todos los reportes (no identifican a nadie)."""

    RECIBIDO: int = 0
    ASIGNADO: int = 0
    EN_ATENCION: int = 0
    CERRADO: int = 0
    RECHAZADO: int = 0


class ResumenPublico(BaseModel):
    totales: TotalesPorEstado
    recientes: list[ReportePublico]


class FiltrosPublicos(BaseModel):
    """Filtros y paginación de GET /publico/reportes."""

    model_config = ConfigDict(extra="ignore")

    estado: EstadoPublico | None = None
    id_categoria: int | None = Field(default=None, gt=0)
    id_distrito: int | None = Field(default=None, gt=0)
    pagina: int = Field(default=1, ge=1)
    por_pagina: int = Field(default=POR_PAGINA_POR_DEFECTO, ge=1, le=POR_PAGINA_MAXIMO)


class CatalogosPublicos(BaseModel):
    """Catálogos para los filtros de la consulta pública (sin sesión)."""

    categorias: list[Categoria]
    distritos: list[Distrito]


class PaginaPublica(BaseModel):
    total: int
    pagina: int
    por_pagina: int
    reportes: list[ReportePublico]
