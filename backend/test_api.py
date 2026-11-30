import os
import pytest
from datetime import date
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Base de datos aislada para pruebas automatizadas
TEST_DB_URL = "sqlite:///./test_vichuquen.db"
engine_test = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine_test)

import database
from models import (
    Base, Municipalidad, Cliente, Vehiculo, TarifaPermiso,
    CargoMunicipal, Usuario, AuditoriaOperacion
)
from seed import hash_password
from main import app

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[database.get_db] = override_get_db
client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=engine_test)
    Base.metadata.create_all(bind=engine_test)
    db = TestingSessionLocal()

    muni = Municipalidad(nombre="Ilustre Municipalidad de Vichuquén", comuna="Vichuquén", rut_institucional="69.100.300-4")
    db.add(muni)
    db.flush()

    c1 = Cliente(rut="12.345.678-5", nombre="María González", correo="maria@test.cl")
    c2 = Cliente(rut="18.765.432-1", nombre="Carlos Muñoz", correo="carlos@test.cl")
    db.add_all([c1, c2])
    db.flush()

    v1 = Vehiculo(cliente_id=c1.id, municipalidad_id=muni.id, patente="ABCD12", tipo="Automovil", marca="Toyota", modelo="Corolla", anio=2022)
    v2 = Vehiculo(cliente_id=c1.id, municipalidad_id=muni.id, patente="EFGH34", tipo="Camioneta", marca="Mitsubishi", modelo="L200", anio=2021)
    v3 = Vehiculo(cliente_id=c2.id, municipalidad_id=muni.id, patente="MNOP78", tipo="Automovil", marca="Suzuki", modelo="Swift", anio=2020)
    db.add_all([v1, v2, v3])

    # Valor impar (65001) para probar redondeo en la segunda cuota
    db.add_all([
        TarifaPermiso(municipalidad_id=muni.id, periodo=2026, tipo_vehiculo="Automovil", valor_base=65001),
        TarifaPermiso(municipalidad_id=muni.id, periodo=2026, tipo_vehiculo="Camioneta", valor_base=89500),
    ])
    db.add(CargoMunicipal(
        municipalidad_id=muni.id, descripcion="Sello municipal", tipo_calculo="MONTO",
        valor=2500, vigencia_desde=date(2026, 1, 1), vigencia_hasta=date(2026, 12, 31), activo=True
    ))
    db.add_all([
        Usuario(correo="admin@test.cl", nombre="Admin", password_hash=hash_password("Admin2026*"), rol="ADMIN"),
        Usuario(correo="maria@test.cl", nombre="María", password_hash=hash_password("Cliente2026*"), rol="CLIENTE", cliente_id=c1.id),
    ])
    db.commit()
    db.close()
    yield
    engine_test.dispose()
    if os.path.exists("test_vichuquen.db"):
        os.remove("test_vichuquen.db")

def get_headers(correo: str, password: str) -> dict:
    r = client.post("/api/auth/login", json={"correo": correo, "password": password})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}

def test_01_ping_y_login_errores():
    assert client.get("/api/ping").json()["status"] == "pong"
    bad = client.post("/api/auth/login", json={"correo": "admin@test.cl", "password": "incorrecta"})
    assert bad.status_code == 401

def test_02_clientes_relacion_1_a_n_y_permisos():
    h_admin = get_headers("admin@test.cl", "Admin2026*")
    h_maria = get_headers("maria@test.cl", "Cliente2026*")

    clientes = client.get("/api/clientes", headers=h_admin).json()
    assert len(clientes) == 2

    vehs_maria = client.get("/api/clientes/1/vehiculos?periodo=2026", headers=h_maria).json()
    assert len(vehs_maria) == 2

    # Un cliente NO puede ver los vehículos de otro cliente (403)
    forbidden = client.get("/api/clientes/2/vehiculos?periodo=2026", headers=h_maria)
    assert forbidden.status_code == 403

def test_03_validacion_pertenencia_en_cotizacion():
    h_admin = get_headers("admin@test.cl", "Admin2026*")
    # Vehículo 3 pertenece a cliente 2, no a cliente 1
    r = client.post("/api/cotizaciones", headers=h_admin, json={"cliente_id": 1, "vehiculo_ids": [1, 3], "periodo": 2026})
    assert r.status_code == 400

def test_04_multivehiculo_dos_cuotas_redondeo_y_duplicados():
    h_maria = get_headers("maria@test.cl", "Cliente2026*")

    # 1. Cotización multivehículo: (65001 + 2500) + (89500 + 2500) = 159501 (IMPAR)
    cot = client.post("/api/cotizaciones", headers=h_maria, json={"cliente_id": 1, "vehiculo_ids": [1, 2], "periodo": 2026})
    assert cot.status_code == 200
    data = cot.json()
    assert data["total_general"] == 159501
    # Ajuste de redondeo en segunda cuota: 79750 + 79751 = 159501
    assert data["plan_dos_cuotas"]["cuota_1"] == 79750
    assert data["plan_dos_cuotas"]["cuota_2"] == 79751

    # 2. Rechazo si el total enviado no coincide con la cotización
    bad_total = client.post("/api/compras", headers=h_maria, json={
        "cliente_id": 1, "vehiculo_ids": [1, 2], "periodo": 2026,
        "modalidad": "DOS_CUOTAS", "total_esperado": 100
    })
    assert bad_total.status_code == 409

    # 3. Compra en 2 cuotas -> Cuota 1 pagada, estado PARCIALMENTE_PAGADO
    comp = client.post("/api/compras", headers=h_maria, json={
        "cliente_id": 1, "vehiculo_ids": [1, 2], "periodo": 2026,
        "modalidad": "DOS_CUOTAS", "total_esperado": 159501
    })
    assert comp.status_code == 200
    c_data = comp.json()
    assert c_data["estado"] == "PARCIALMENTE_PAGADO"
    assert c_data["monto_pagado"] == 79750
    assert c_data["saldo_restante"] == 79751

    # 4. Intentar cotizar de nuevo el mismo vehículo en 2026 -> Rechazo 409
    dup_veh = client.post("/api/cotizaciones", headers=h_maria, json={"cliente_id": 1, "vehiculo_ids": [1], "periodo": 2026})
    assert dup_veh.status_code == 409

    # 5. Consultar cuotas y bloquear pago duplicado de Cuota 1 (409)
    hist = client.get("/api/clientes/1/compras", headers=h_maria).json()
    cuotas = hist[0]["cuotas"]
    cuota_1_id = next(q["id"] for q in cuotas if q["numero_cuota"] == 1)
    cuota_2_id = next(q["id"] for q in cuotas if q["numero_cuota"] == 2)

    dup_c1 = client.post(f"/api/cuotas/{cuota_1_id}/pagar", headers=h_maria)
    assert dup_c1.status_code == 409

    # 6. Pagar Cuota 2 por separado -> estado PAGADO y saldo 0
    pago_c2 = client.post(f"/api/cuotas/{cuota_2_id}/pagar", headers=h_maria)
    assert pago_c2.status_code == 200
    assert pago_c2.json()["estado_compra"] == "PAGADO"
    assert pago_c2.json()["saldo_restante"] == 0

    # 7. Intentar pagar Cuota 2 otra vez -> 409
    assert client.post(f"/api/cuotas/{cuota_2_id}/pagar", headers=h_maria).status_code == 409

def test_05_historico_inmutable_al_cambiar_tarifa():
    h_admin = get_headers("admin@test.cl", "Admin2026*")
    # Cambiar tarifa de Automovil a $99.999
    r = client.put("/api/tarifas/1", headers=h_admin, json={
        "municipalidad_id": 1, "periodo": 2026, "tipo_vehiculo": "Automovil", "valor_base": 99999
    })
    assert r.status_code == 200

    # Verificar que la compra anterior de María mantiene su valor histórico ($65.001 y total $159.501)
    hist = client.get("/api/clientes/1/compras", headers=h_admin).json()
    assert hist[0]["total_general"] == 159501
    auto = next(v for v in hist[0]["vehiculos"] if v["patente"] == "ABCD12")
    assert auto["valor_base"] == 65001

def test_06_pago_total_pdf_y_auditoria():
    h_admin = get_headers("admin@test.cl", "Admin2026*")
    # Cotizar vehículo 3 (Carlos) con la tarifa actualizada (99999 + 2500 = 102499)
    cot = client.post("/api/cotizaciones", headers=h_admin, json={"cliente_id": 2, "vehiculo_ids": [3], "periodo": 2026}).json()
    assert cot["total_general"] == 102499

    comp = client.post("/api/compras", headers=h_admin, json={
        "cliente_id": 2, "vehiculo_ids": [3], "periodo": 2026,
        "modalidad": "TOTAL", "total_esperado": 102499
    })
    assert comp.status_code == 200
    folio = comp.json()["folio"]
    assert comp.json()["estado"] == "PAGADO"
    assert comp.json()["saldo_restante"] == 0

    # Verificar descarga PDF real y que no expone contraseñas ni tokens
    pdf = client.get(f"/api/comprobantes/{folio}/pdf")
    assert pdf.status_code == 200
    assert pdf.headers["content-type"] == "application/pdf"
    assert pdf.content.startswith(b"%PDF")
    assert b"Admin2026*" not in pdf.content

    # Verificar auditoría persistida en BD
    db = TestingSessionLocal()
    eventos = db.query(AuditoriaOperacion).all()
    db.close()
    assert len(eventos) >= 4