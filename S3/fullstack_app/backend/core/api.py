from ninja import NinjaAPI
from api_app.api import router as app_router

api = NinjaAPI(
    title="Curso Fullstack API",
    version="1.0.0",
    description="API base para el taller de Login y CRUD de usuarios"
)

# Registrar el router de nuestra aplicación
api.add_router("/auth/", app_router)
