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
