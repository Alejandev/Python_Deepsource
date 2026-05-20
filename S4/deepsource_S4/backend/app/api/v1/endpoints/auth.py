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
