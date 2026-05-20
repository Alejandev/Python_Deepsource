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
