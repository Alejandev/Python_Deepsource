# 🛠️ Fase 0: Requisitos Previos

Si no tienes estas herramientas, instálalas aquí:

1.  **Python 3.12+**
    *   Descárgalo en [python.org/downloads](https://www.python.org/downloads/).
    *   ⚠️ **Windows:** Al instalar, asegúrate de marcar la casilla **"Add Python to PATH"**.
    ```bash
    python --version
    ```
2.  **Node.js (LTS)** y **npm** (Opcional para el backend, necesario para el frontend)
    *   Descárgalo en [nodejs.org](https://nodejs.org/).
    ```bash
    node -v
    npm -v
    ```
3.  **Git**
    *   Descárgalo en [git-scm.com](https://git-scm.com/).
    ```bash
    git --version
    ```
4.  **Extensión Ruff** en VS Code/Cursor.

---

## 🏗️ Fase 1: Configuración del Proyecto (Local)

Sigue estos pasos para levantar el entorno base:

### 1. Clonar y preparar Backend
```bash
# Clonar el repositorio
git clone https://github.com/Alejandev/python_s4.git
cd python_s4

# Instalar la versión 3.12.9 (Si usas pyenv)
pyenv install 3.12.9
pyenv rehash
pyenv local 3.12.9

# Crear entorno virtual
python -m venv .venv

# Activar entorno (Windows)
source .venv/Scripts/activate

# Activar entorno (macOS/Linux)
source .venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
pip install -r requirements-dev.txt

# Configurar variables de entorno
cp .env.example .env
```

### 2. Verificar funcionamiento
Arranca el servidor de desarrollo:
```bash
uvicorn app.main:app --reload
```
> Accede a **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs). Deberías ver la documentación interactiva con los endpoints iniciales.

---

## 🔐 Fase 2: Implementación de Autenticación (JWT)

En esta fase configuraremos la base de datos SQLite y crearemos el sistema de login.

### 1. Preparar la Base de Datos
Abre el archivo `app/db/session.py` y completa la configuración para gestionar la conexión asíncrona:

```python
# app/db/session.py
from sqlalchemy.ext.asyncio import (  # Motor y sesión para operaciones asíncronas
    AsyncSession,
    create_async_engine,
)
from sqlalchemy.orm import (  # Herramientas para crear sesiones y la clase base de modelos
    declarative_base,
    sessionmaker,
)

# Definimos la URL: sqlite+aiosqlite habilita el modo asíncrono para SQLite
DATABASE_URL = "sqlite+aiosqlite:///./crypto_aggregator.db"

# Creamos el engine (motor): es el puente de comunicación con la base de datos
# echo=True permite ver las consultas SQL que se ejecutan en la consola (útil para aprender)
engine = create_async_engine(DATABASE_URL, echo=True)

# Configuramos la "fábrica" de sesiones. Cada vez que alguien pida una sesión, usará esta configuración.
# expire_on_commit=False es vital en modo asíncrono para evitar que los objetos se "desconecten"
AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

# Esta es la clase base de la que heredarán todos nuestros modelos (User, etc.)
Base = declarative_base()


# Esta función es una 'dependencia'. Se encarga de abrir una sesión y cerrarla al terminar la petición.
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session  # El 'yield' entrega la sesión al endpoint y espera a que termine para cerrar el bloque 'with'
```

### 2. Definir el Modelo de Usuario
Abre el archivo `app/models/user.py` y completa la definición:

```python
# app/models/user.py
from sqlalchemy import (
    Boolean,
    Column,
    Integer,
    String,
)  # Tipos de datos de base de datos

from app.db.session import Base  # Importamos la clase base que configuramos antes


class User(Base):  # Heredamos de Base para que SQLAlchemy sepa que es una tabla
    __tablename__ = "users"  # Nombre físico de la tabla en el archivo .db

    # Definición de columnas
    id = Column(Integer, primary_key=True, index=True)  # ID autoincremental
    email = Column(
        String, unique=True, index=True, nullable=False
    )  # Email único y obligatorio
    hashed_password = Column(
        String, nullable=False
    )  # Aquí guardaremos la contraseña ya encriptada
    is_active = Column(
        Boolean, default=True
    )  # Campo para desactivar usuarios sin borrarlos
```

### 3. Verificar la Base de Datos
La base de datos `crypto_aggregator.db` ya viene pre-configurada con un usuario administrador. Solo debes asegurarte de que el archivo existe en la raíz del proyecto.

**Credenciales del usuario administrador:**
*   **Email:** `admin@example.com`
*   **Password:** `admin123`

> 💡 **Nota:** Si por alguna razón necesitas reiniciar la base de datos, puedes usar el script `init_db.py` proporcionado:

```python
# init_db.py
import asyncio

from sqlalchemy.future import select

from app.core.security import get_password_hash
from app.db.session import AsyncSessionLocal, Base, engine
from app.models.user import User


async def init_db():
    # Creamos las tablas físicas (necesitamos que los modelos estén completos temporalmente o definirlos aquí)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(User).filter(User.email == "admin@example.com")
        )
        user = result.scalars().first()

        if not user:
            new_user = User(
                email="admin@example.com",
                hashed_password=get_password_hash("admin123"),
                is_active=True,
            )
            db.add(new_user)
            await db.commit()
            print(
                "Base de datos inicializada y usuario admin creado (admin@example.com / admin123)"
            )
        else:
            print("La base de datos ya está inicializada.")


if __name__ == "__main__":
    asyncio.run(init_db())
```

Ejecuta el script desde la terminal:
```bash
python init_db.py
```

---

### 4. Implementar Seguridad
Abre `app/core/security.py` y completa la función de verificación:

```python
# app/core/security.py
def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Usa el contexto de passlib para comparar el texto plano con el hash de la DB
    return pwd_context.verify(plain_password, hashed_password)
```

---

### 5. Completar el Endpoint de Login
Abre el archivo `app/api/v1/endpoints/auth.py` y completa la lógica:

```python
# app/api/v1/endpoints/auth.py
from fastapi import APIRouter, Depends, HTTPException, status  # Herramientas de FastAPI
from fastapi.security import (
    OAuth2PasswordRequestForm,
)  # Ayudante para capturar login desde Swagger
from sqlalchemy.ext.asyncio import AsyncSession  # Tipo de dato para la sesión
from sqlalchemy.future import select  # Nueva sintaxis de SQLAlchemy para consultas

from app.core.security import (
    create_access_token,
    verify_password,
)  # Nuestras utilidades de seguridad
from app.db.session import get_db  # La dependencia que creamos en session.py
from app.models.user import User  # El modelo de usuario que acabamos de definir

router = APIRouter()  # Creamos el router para agrupar las rutas de autenticación


@router.post("/login")
async def login(
    db: AsyncSession = Depends(get_db),  # Inyectamos la sesión de base de datos
    form_data: OAuth2PasswordRequestForm = Depends(),  # Inyectamos los datos del formulario (username/password)
):
    # Buscamos al usuario por su email (username en el formulario)
    result = await db.execute(select(User).filter(User.email == form_data.username))
    user = result.scalars().first()  # Obtenemos el primer resultado o None

    # Validamos: si no existe el usuario O la contraseña no coincide, lanzamos error 401
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o contraseña incorrectos",
        )

    # Si todo está bien, generamos un token JWT firmado
    access_token = create_access_token(subject=user.email)

    # Devolvemos el token y el tipo (Bearer es el estándar)
    return {"access_token": access_token, "token_type": "bearer"}
```

---

### 6. Registrar el Router en la API
Para que las rutas sean accesibles, debemos registrarlas en el concentrador de la versión 1:

```python
# app/api/v1/api.py
from fastapi import APIRouter

from app.api.v1.endpoints import auth, prices  # Importamos los módulos de endpoints

api_router = APIRouter()  # Router principal que agrupa todo

# Registramos el router de auth bajo el prefijo /auth
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Registramos el router de precios bajo el prefijo /prices
api_router.include_router(prices.router, prefix="/prices", tags=["prices"])
```

> ❓ **Pregunta para la clase:** Al abrir el endpoint `/login` en Swagger, verán campos extra como `grant_type` y `scope`. ¿Por qué creen que están ahí si solo necesitamos email y password?
>
> **Explicación para el docente:** Esos campos pertenecen al estándar **OAuth2**:
> *   **`grant_type`**: Define el método de autenticación (en nuestro caso es "password").
> *   **`scope`**: Permite solicitar niveles de acceso específicos (permisos).
> *   **`client_id` / `client_secret`**: Se usan cuando la aplicación que se loguea es un tercero (como cuando usas "Login with Google").
> *   *Nota:* Usamos `OAuth2PasswordRequestForm` para que Swagger nos habilite automáticamente el botón de **Authorize** (el candado).

---

**Credenciales del usuario administrador:**
*   **Email:** admin@example.com
*   **Password:** admin123

## 🚀 Fase 3: Crypto Aggregator (Asincronía y Performance)

En esta fase implementaremos la lógica para consultar múltiples APIs externas en paralelo y normalizar sus respuestas.

### 1. Configurar el Servicio de Criptomonedas
Abre `app/services/crypto_service.py` e implementa la lógica de extracción. Usaremos un mapeo para que el usuario pueda escribir "BTC" y nosotros sepamos qué pedirle a cada API:

```python
# app/services/crypto_service.py
import asyncio
import time
from typing import Any

import httpx

from app.core.config import settings


class CryptoService:
    # Mapeo de símbolos para cada API
    SYMBOL_MAP = {
        "BTC": {"binance": "BTCUSDT", "coingecko": "bitcoin", "kraken": "XXBTZUSD"},
        "ETH": {"binance": "ETHUSDT", "coingecko": "ethereum", "kraken": "XETHZUSD"},
    }

    async def get_binance_price(
        self, client: httpx.AsyncClient, symbol: str
    ) -> float | None:
        start = time.perf_counter()
        try:
            api_symbol = self.SYMBOL_MAP.get(symbol, {}).get("binance")
            if not api_symbol:
                return None

            response = await client.get(
                f"{settings.BINANCE_API_URL}?symbol={api_symbol}"
            )
            if response.status_code != 200:
                print(
                    f"ERROR: Binance | Status: {response.status_code} | {response.text}"
                )
                return None

            data = response.json()
            price = float(data["price"])
            elapsed = time.perf_counter() - start
            print(f"DEBUG: Binance | {symbol} | {price} | {elapsed:.4f}s")
            return price
        except Exception as e:
            print(f"ERROR: Binance | Exception: {str(e)}")
            return None

    async def get_coingecko_price(
        self, client: httpx.AsyncClient, symbol: str
    ) -> float | None:
        start = time.perf_counter()
        try:
            api_symbol = self.SYMBOL_MAP.get(symbol, {}).get("coingecko")
            if not api_symbol:
                return None

            response = await client.get(
                f"{settings.COINGECKO_API_URL}?ids={api_symbol}&vs_currencies=usd"
            )
            if response.status_code != 200:
                print(
                    f"ERROR: CoinGecko | Status: {response.status_code} | {response.text}"
                )
                return None

            data = response.json()
            price = float(data[api_symbol]["usd"])
            elapsed = time.perf_counter() - start
            print(f"DEBUG: CoinGecko | {symbol} | {price} | {elapsed:.4f}s")
            return price
        except Exception as e:
            print(f"ERROR: CoinGecko | Exception: {str(e)}")
            return None

    async def get_kraken_price(
        self, client: httpx.AsyncClient, symbol: str
    ) -> float | None:
        start = time.perf_counter()
        try:
            api_symbol = self.SYMBOL_MAP.get(symbol, {}).get("kraken")
            if not api_symbol:
                return None

            response = await client.get(f"{settings.KRAKEN_API_URL}?pair={api_symbol}")
            if response.status_code != 200:
                print(
                    f"ERROR: Kraken | Status: {response.status_code} | {response.text}"
                )
                return None

            data = response.json()
            result = data["result"]
            pair_data = list(result.values())[0]
            price = float(pair_data["c"][0])
            elapsed = time.perf_counter() - start
            print(f"DEBUG: Kraken | {symbol} | {price} | {elapsed:.4f}s")
            return price
        except Exception as e:
            print(f"ERROR: Kraken | Exception: {str(e)}")
            return None

    async def fetch_all_prices(self, symbol: str) -> dict[str, Any]:
        symbol = symbol.upper()
        start_time = time.perf_counter()

        async with httpx.AsyncClient(timeout=5.0) as client:
            # 1. Creamos las tareas (sin ejecutarlas aún)
            tasks = [
                self.get_binance_price(client, symbol),
                self.get_coingecko_price(client, symbol),
                self.get_kraken_price(client, symbol),
            ]

            # 2. Ejecutamos TODAS en paralelo usando asyncio.gather
            # return_exceptions=True evita que un fallo en una API tire abajo todo el proceso
            results = await asyncio.gather(*tasks, return_exceptions=True)

        end_time = time.perf_counter()

        # 3. Procesamos resultados
        prices = {
            "binance": results[0] if isinstance(results[0], float) else None,
            "coingecko": results[1] if isinstance(results[1], float) else None,
            "kraken": results[2] if isinstance(results[2], float) else None,
        }

        return {
            "symbol": symbol,
            "prices": prices,
            "execution_time": end_time - start_time,
        }


crypto_service = CryptoService()
```

### 2. Implementar el Endpoint Agregador
Abre `app/api/v1/endpoints/prices.py` y conecta el servicio con el router:

```python
# app/api/v1/endpoints/prices.py
from fastapi import APIRouter, HTTPException

from app.schemas.crypto import CryptoResponse
from app.services.crypto_service import crypto_service

router = APIRouter()


@router.get("/{symbol}", response_model=CryptoResponse)
async def get_crypto_prices(
    symbol: str,
    # current_user = Depends(get_current_user) # Descomentar para requerir login
):
    try:
        data = await crypto_service.fetch_all_prices(symbol)

        # Filtrar valores None para el cálculo del promedio
        valid_prices = [p for p in data["prices"].values() if p is not None]

        if not valid_prices:
            raise HTTPException(
                status_code=503,
                detail="No se pudieron obtener precios de ninguna fuente",
            )

        avg_price = sum(valid_prices) / len(valid_prices)

        return {
            "symbol": data["symbol"],
            "average_price": round(avg_price, 2),
            "details": data["prices"],
            "fastest_source": "Dynamic (Calculated)",  # Opcional: implementar lógica de tiempo individual
            "execution_time": round(data["execution_time"], 4),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error interno: {str(e)}") from e
```

### 3. ¡Prueba el Performance!
1. Asegúrate de que `uvicorn` esté corriendo.
2. Ve a Swagger: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).
3. Prueba el endpoint `GET /api/v1/prices/BTC`.
4. **El reto:** Mira el `execution_time`. Debería ser muy similar al tiempo de respuesta de la API más lenta, en lugar de la suma de las tres.

---

## 🎨 Fase 4: Frontend (React + Vite)

Ahora que el Backend es funcional, vamos a preparar la interfaz de usuario.

### 1. Inicializar el Proyecto
Desde una nueva terminal, entra en la carpeta `frontend` e inicializa Vite:

```bash
npm install
```

### 2. Estructura Inicial
Vite creará una estructura básica. Los archivos más importantes que editaremos en la siguiente sesión serán:
*   `src/App.jsx`: Componente principal.
*   `src/index.css`: Estilos globales.

### 3. Ejecutar el Frontend
Para ver la aplicación en blanco:
```bash
npm run dev
```
> Accede a: [http://localhost:5173](http://localhost:5173)

---

### 🎉 ¡Felicidades! 
Has completado la configuración del Backend y la inicialización del Frontend para el **Crypto Aggregator**.
