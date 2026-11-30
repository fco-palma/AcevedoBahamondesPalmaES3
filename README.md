# Sistema Municipal de Permisos de Circulación — Municipalidad de Vichuquén (ES3)

- **Carrera:** Ingeniería de Ejecución Informática
- **Académico:** Pablo Vilches Valenzuela
- **Integrantes:** Marijose Ignacia Acevedo, Luis Felipe Bahamondes, Francisco Javier Palma
- **Fecha de entrega:** Lunes 30 de noviembre de 2026
- **Stack:** PostgreSQL 16 (Docker) · FastAPI + SQLAlchemy · Angular (Web) · Ionic Angular (Móvil)

---

## 1. Estructura del Proyecto

- `database/`: `docker-compose.yml` para levantar PostgreSQL 16 independiente en el puerto `5433` (evita conflictos con PostgreSQL local en `5432`).
- `backend/`: API REST FastAPI, ORM SQLAlchemy (`models.py`), autenticación JWT (`auth.py`), carga inicial de datos y tarifas (`seed.py`), generación de boletas PDF (`pdf_generator.py`) y pruebas automatizadas (`test_api.py`).
- `web-angular/`: Aplicación Web SPA Angular (continuidad de módulos de Evaluación 2 + portal multivehículo, cuotas, historial, comprobante/PDF, mantenedor municipal y servicios `LogService`, `LoadingService` y `AlertService`).
- `mobile-ionic/`: Aplicación móvil Ionic Angular conectada a la misma API REST FastAPI (vehículos, saldos/cuotas, comprobantes PDF y ping/pong).
- `evidencias/`: Capturas de pantalla de los 7 casos mínimos obligatorios, pruebas `pytest` y verificación directa en PostgreSQL.

---

## 2. Requisitos Previos (macOS / Windows)

- **Docker Desktop** instalado y en ejecución (la imagen oficial `postgres:16` funciona de forma nativa en Apple Silicon M1/M2/M3 y en Intel).
- **Python 3.11+** (`python3 --version` en macOS).
- **Node.js 20+ y npm** (`node -v`).

---

## 3. Guía Rápida de Ejecución en macOS (MacBook Air — Terminal)

> **Tip:** Abre la carpeta del proyecto en Terminal y usa **`Cmd + T`** para abrir **3 pestañas en paralelo** (1 para Backend/BD, 1 para Web Angular y 1 para Móvil Ionic).

### Pestaña 1 — Base de Datos PostgreSQL + Datos Semilla + API FastAPI (puerto `8000`)

```bash
# 1. Levantar PostgreSQL independiente en Docker (puerto 5433)
docker compose -f database/docker-compose.yml up -d

# 2. Crear archivo de variables de entorno local (no se incluyen secretos en el ZIP)
cp backend/.env.example backend/.env

# 3. Crear entorno virtual, instalar dependencias y cargar tarifas/clientes iniciales
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python3 seed.py

# 4. Levantar API REST FastAPI
uvicorn main:app --reload

```

- **API activa en:** `http://127.0.0.1:8000`
- **Swagger:** `http://127.0.0.1:8000/docs`
- **Ping/Pong:** `http://127.0.0.1:8000/api/ping`
- *(Pruebas unitarias backend: con `(venv)` activo en `backend/`, ejecutar `pytest -v` → 6 passed).*

### Pestaña 2 — Aplicación Web Angular (puerto `4200`)

```bash
cd web-angular
npm install
npx ng serve
```
- **Web disponible en:** `http://localhost:4200`

### Pestaña 3 — Aplicación Móvil Ionic Angular (puerto `8100`)

```bash
cd mobile-ionic
npm install
npx ionic serve
```
- **Móvil disponible en:** `http://localhost:8100` *(vista móvil en Safari/Chrome con `Cmd + Option + I`)*.

### Equivalente rápido en Windows (PowerShell)
Solo cambia la Pestaña 1 por:
```powershell
docker compose -f database\docker-compose.yml up -d
copy backend\.env.example backend\.env
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python seed.py
uvicorn main:app --reload
```

---

## 4. Variables de Entorno (`backend/.env.example`)

El archivo `backend/.env` no se incluye en el ZIP por seguridad. Al copiar `backend/.env.example` se utilizan estos parámetros locales:

```env
DATABASE_URL=postgresql://muni_user:muni_password@localhost:5433/permisos_vichuquen
SECRET_KEY=clave_secreta_desarrollo_vichuquen_2026
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480
```

---

## 5. Usuarios de Prueba y Carga de Tarifas (`seed.py`)

Ejecutar `python3 seed.py` crea las tablas vía SQLAlchemy y carga los datos y tarifas iniciales:

| Rol | Correo | Contraseña | Datos precargados |
| :--- | :--- | :--- | :--- |
| Administrador Municipal | `admin@vichuquen.cl` | `Admin2026*` | Mantenedor de tarifas/cargos + Visor de Logs |
| Cliente 1 (María González) | `maria.gonzalez@ejemplo.cl` | `Cliente2026*` | 3 vehículos (`ABCD12`, `EFGH34`, `IJKL56`) |
| Cliente 2 (Carlos Muñoz) | `carlos.munoz@ejemplo.cl` | `Cliente2026*` | 1 vehículo (`MNOP78`) |

- **Tarifas 2026:** `Automovil` ($65.001), `Camioneta` ($89.500), `Motocicleta` ($34.200).
- **Cargos municipales:** Sello municipal ($2.500 monto fijo) y Mantención vial (2% porcentual).
- **Reiniciar BD limpia:** `docker compose -f database/docker-compose.yml down -v && docker compose -f database/docker-compose.yml up -d` y volver a correr `python3 seed.py`.

---

## 6. Pasos para Probar Compra, Cuota 1, Cuota 2, Duplicados y PDF

1. **Continuidad E2 y Login (`http://localhost:4200`):** Revisar vistas heredadas de E2; entrar a `/login` e iniciar sesión con `admin@vichuquen.cl` / `Admin2026*`.
2. **Tarifas, Cargos y `LogService` (`/admin-tarifas`):** Presionar **Probar Ping/Pong API** y editar/crear una tarifa o cargo; revisar los registros en vivo de `LogService`.
3. **Compra Multivehículo + Cuota 1 (`/portal-pagos`):** Seleccionar a **María González**, marcar `ABCD12` y `EFGH34`, presionar **Cotizar**, elegir **Plan Dos Cuotas** y confirmar pago → estado `PARCIALMENTE_PAGADO`, boleta en pantalla y botón **Descargar Boleta PDF**.
4. **Rechazo de Duplicados + Cuota 2 (`/historial-pagos`):** Seleccionar a María González; presionar **Probar Duplicado** sobre Cuota 1 (rechazo `HTTP 409`); luego presionar **Pagar Cuota 2** → nuevo folio/PDF, estado `PAGADO` y saldo `$0`.
5. **Pago Total (`/portal-pagos`):** Seleccionar a **Carlos Muñoz** (`MNOP78`), cotizar, elegir **Pago Total** y confirmar → estado `PAGADO`, saldo `$0` y PDF descargable.
6. **App Móvil Ionic (`http://localhost:8100`):** Probar **Ping**, ingresar con `maria.gonzalez@ejemplo.cl` / `Cliente2026*` y revisar las 3 pestañas (Vehículos, Saldos/Cuotas y Comprobantes PDF).

---

## 7. Endpoints Principales de la API FastAPI

- `GET /api/ping` — Estado de la API y evidencia de `LogService`.
- `POST /api/auth/login` — Autenticación JWT.
- `GET /api/clientes?q=...` · `GET /api/clientes/{id}/vehiculos?periodo=2026` — Clientes y vehículos (1:N).
- `GET / POST / PUT /api/tarifas` · `GET / POST / PUT /api/cargos` — Mantenedor municipal.
- `POST /api/cotizaciones` — Cotización individual o multivehículo desde BD.
- `POST /api/compras` — Compra transaccional (`TOTAL` o `DOS_CUOTAS`).
- `POST /api/cuotas/{id}/pagar` — Pago separado de cuota con bloqueo de duplicados (`409`).
- `GET /api/clientes/{id}/compras` — Historial de compras, saldos y cuotas.
- `GET /api/comprobantes/{folio}` · `GET /api/comprobantes/{folio}/pdf` — Comprobante JSON y descarga PDF.