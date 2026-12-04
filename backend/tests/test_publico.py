"""F7: consulta pública sin sesión, sin código del reporte y sin datos personales."""

import json

import pytest

from apoyo import crear, id_categoria, id_distrito

PROHIBIDAS = ("codigo", "correo", "id_usuario", "ciudadano", "latitud", "longitud", "historial", "id_reporte")


@pytest.fixture
def reportes(client, sql, base_pruebas):
    """Un reporte por estado; devuelve {estado: referencia}. Como el código no es público,
    cada reporte se reconoce por una referencia única. Los estados se fijan en la base de pruebas."""
    ana = base_pruebas["ciudadano_a"]
    combinaciones = {
        "RECIBIDO": ("Pistas y veredas", "Huancayo"),
        "ASIGNADO": ("Pistas y veredas", "Huancayo"),
        "EN_ATENCION": ("Limpieza pública y residuos", "El Tambo"),
        "CERRADO": ("Pistas y veredas", "Chilca"),
        "RECHAZADO": ("Pistas y veredas", "Huancayo"),
    }
    referencias = {}
    for estado, (categoria, distrito) in combinaciones.items():
        referencia = f"Referencia de prueba {estado}"
        r = crear(client, sql, ana, referencia=referencia,
                  id_categoria=id_categoria(sql, categoria), id_distrito=id_distrito(sql, distrito))
        assert r.status_code == 201, r.text
        referencias[estado] = referencia
        if estado != "RECIBIDO":
            sql("UPDATE reporte SET estado = %s WHERE id_reporte = %s", (estado, r.json()["id_reporte"]))
    return referencias


def _referencias(reportes_publicos) -> set[str]:
    return {r["referencia"] for r in reportes_publicos}


def _sin_datos_privados(cuerpo) -> None:
    texto = json.dumps(cuerpo)
    for clave in PROHIBIDAS:
        assert f'"{clave}"' not in texto, clave
    assert "Ana Prueba" not in texto and "@prueba.test" not in texto
    assert "WR-" not in texto  # ningún código de reporte


def test_los_endpoints_responden_sin_token(client, reportes):
    publicos = {reportes[e] for e in ("ASIGNADO", "EN_ATENCION", "CERRADO")}
    resumen = client.get("/publico/resumen")
    assert resumen.status_code == 200
    assert resumen.json()["totales"] == {"RECIBIDO": 1, "ASIGNADO": 1, "EN_ATENCION": 1, "CERRADO": 1, "RECHAZADO": 1}
    assert _referencias(resumen.json()["recientes"]) == publicos

    lista = client.get("/publico/reportes")
    assert lista.status_code == 200
    assert lista.json()["total"] == 3 and lista.json()["pagina"] == 1 and lista.json()["por_pagina"] == 12
    assert _referencias(lista.json()["reportes"]) == publicos
    tarjeta = lista.json()["reportes"][0]
    assert set(tarjeta) == {"categoria", "distrito", "referencia", "estado", "fecha_creacion", "foto_url"}
    assert tarjeta["foto_url"].startswith("/uploads/reportes/")


def test_catalogos_publicos_sin_token(client):
    cuerpo = client.get("/publico/catalogos").json()
    assert len(cuerpo["categorias"]) == 5 and len(cuerpo["distritos"]) == 3
    assert set(cuerpo["categorias"][0]) == {"id_categoria", "nombre"}
    assert set(cuerpo["distritos"][0]) == {"id_distrito", "nombre"}


@pytest.mark.parametrize("estado", ["RECIBIDO", "RECHAZADO"])
def test_recibido_y_rechazado_no_son_publicos(client, reportes, estado):
    assert reportes[estado] not in _referencias(client.get("/publico/reportes").json()["reportes"])
    assert reportes[estado] not in _referencias(client.get("/publico/resumen").json()["recientes"])


def test_no_existe_detalle_publico_por_codigo(client, sql, reportes):
    codigo = sql("SELECT codigo FROM reporte WHERE estado = 'CERRADO'")[0]["codigo"]
    assert client.get(f"/publico/reportes/{codigo}").status_code == 404


def test_filtros_y_paginacion(client, sql, reportes):
    por_estado = client.get("/publico/reportes", params={"estado": "EN_ATENCION"}).json()
    assert _referencias(por_estado["reportes"]) == {reportes["EN_ATENCION"]}

    pistas = id_categoria(sql, "Pistas y veredas")
    por_categoria = client.get("/publico/reportes", params={"id_categoria": pistas}).json()
    assert _referencias(por_categoria["reportes"]) == {reportes["ASIGNADO"], reportes["CERRADO"]}

    chilca = id_distrito(sql, "Chilca")
    por_distrito = client.get("/publico/reportes", params={"id_distrito": chilca}).json()
    assert _referencias(por_distrito["reportes"]) == {reportes["CERRADO"]}

    pagina1 = client.get("/publico/reportes", params={"por_pagina": 2, "pagina": 1}).json()
    pagina2 = client.get("/publico/reportes", params={"por_pagina": 2, "pagina": 2}).json()
    assert pagina1["total"] == pagina2["total"] == 3
    assert len(pagina1["reportes"]) == 2 and len(pagina2["reportes"]) == 1
    assert not _referencias(pagina1["reportes"]) & _referencias(pagina2["reportes"])

    assert len(client.get("/publico/resumen", params={"limite": 1}).json()["recientes"]) == 1


@pytest.mark.parametrize("ruta,params", [
    ("/publico/resumen", {"limite": 0}),
    ("/publico/resumen", {"limite": 13}),
    ("/publico/reportes", {"por_pagina": 0}),
    ("/publico/reportes", {"por_pagina": 25}),
    ("/publico/reportes", {"pagina": 0}),
    ("/publico/reportes", {"estado": "RECIBIDO"}),
    ("/publico/reportes", {"estado": "RECHAZADO"}),
])
def test_limites_fuera_de_rango_dan_422(client, ruta, params):
    respuesta = client.get(ruta, params=params)
    assert respuesta.status_code == 422
    assert isinstance(respuesta.json()["detail"], str)


def test_limites_en_el_borde_se_aceptan(client, reportes):
    assert client.get("/publico/resumen", params={"limite": 12}).status_code == 200
    assert client.get("/publico/reportes", params={"por_pagina": 24}).status_code == 200


def test_ninguna_respuesta_incluye_codigo_ni_datos_personales(client, reportes):
    _sin_datos_privados(client.get("/publico/resumen").json())
    _sin_datos_privados(client.get("/publico/reportes").json())
    _sin_datos_privados(client.get("/publico/catalogos").json())
