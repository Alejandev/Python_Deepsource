# app/api/v1/api.py
from fastapi import APIRouter

from app.api.v1.endpoints import auth, prices  # Importamos los módulos de endpoints

api_router = APIRouter()  # Router principal que agrupa todo

# Registramos el router de auth bajo el prefijo /auth
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Registramos el router de precios bajo el prefijo /prices
api_router.include_router(prices.router, prefix="/prices", tags=["prices"])
