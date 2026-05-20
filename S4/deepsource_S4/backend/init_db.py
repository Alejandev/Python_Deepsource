# init_db.py
import asyncio

from sqlalchemy.future import select

# TODO: Importar las herramientas necesarias para la inicialización
# from app.db.session import ...
# from app.models.user import ...


async def init_db():
    # TODO: Crear las tablas en la base de datos
    # TODO: Crear un usuario administrador por defecto si no existe
    print("TODO: Implementar inicialización de la base de datos")


if __name__ == "__main__":
    asyncio.run(init_db())
