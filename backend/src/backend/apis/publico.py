"""Rutas públicas (F7): sin autenticación y sin datos personales."""

from typing import Annotated

from fastapi import APIRouter, Query

from backend.core.dependencies import PublicoServiceDep
from backend.schemas.publico import (
    LIMITE_RESUMEN_MAXIMO, LIMITE_RESUMEN_POR_DEFECTO, CatalogosPublicos, FiltrosPublicos, PaginaPublica,
    ReportePublicoDetalle, ResumenPublico,
)


router = APIRouter(prefix="/publico", tags=["Público"])


@router.get("/resumen", response_model=ResumenPublico)
def resumen(
    service: PublicoServiceDep,
    limite: Annotated[int, Query(ge=1, le=LIMITE_RESUMEN_MAXIMO)] = LIMITE_RESUMEN_POR_DEFECTO,
):
    return service.resumen(limite)


@router.get("/catalogos", response_model=CatalogosPublicos)
def catalogos(service: PublicoServiceDep):
    return service.catalogos_publicos()


@router.get("/reportes", response_model=PaginaPublica)
def listar(service: PublicoServiceDep, filtros: Annotated[FiltrosPublicos, Query()]):
    return service.listar(filtros)


@router.get("/reportes/{codigo}", response_model=ReportePublicoDetalle)
def detalle(codigo: str, service: PublicoServiceDep):
    return service.detalle(codigo)
