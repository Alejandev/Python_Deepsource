# 🚀 Guía del Taller: Fullstack App (Django Ninja + React)

Este repositorio es la base para el taller de **Integración Fullstack**. Contiene un boilerplate pre-configurado para que nos enfoquemos en la lógica de negocio: **Autenticación y CRUD de Usuarios**.

---

## 🛠️ Fase 0: Requisitos Previos

Si no tienes estas herramientas, instálalas aquí:

1.  **Python 3.12+**
    *   Descárgalo en [python.org/downloads](https://www.python.org/downloads/).
    *   ⚠️ **Windows:** Al instalar, asegúrate de marcar la casilla **"Add Python to PATH"**.
    ```bash
    python --version
    ```
2.  **Node.js (LTS)** y **npm**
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
# Entrar a la carpeta del backend
cd backend


# Instalar la versión 3.12.9
pyenv install 3.12.9

# Refrescar versiones (necesario en Windows)
pyenv rehash

# Seleccionar versión de Python (Opcional)
pyenv local 3.12.9

# Crear entorno virtual
python -m venv .venv

# Activar entorno (Windows)
source .venv/Scripts/activate

# Activar entorno (macOS/Linux)
source .venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar migraciones iniciales
python manage.py migrate
```

### 2. Verificar funcionamiento
Arranca el servidor de desarrollo:
```bash
python manage.py runserver
```
> Accede a **Swagger UI**: [http://127.0.0.1:8000/api/docs](http://127.0.0.1:8000/api/docs). Deberías ver un endpoint de `/status` funcionando.

---

## 🔐 Fase 2: Backend - Lógica de Usuarios (Tu Turno)

Aquí es donde empezamos a codificar. El objetivo es crear los Schemas y Endpoints para gestionar usuarios.

### 2.1 🔥 CREAR: Definir Schemas (`api_app/schemas.py`)
Usamos Pydantic para validar los datos que entran y salen.
```python
from ninja import Schema

class UserLoginSchema(Schema):
    username: str
    password: str

class UserCreateSchema(Schema):
    username: str
    email: str
    password: str

class UserOutSchema(Schema):
    id: int
    username: str
    email: str
    is_active: bool
```

### 2.2 🔥 CREAR: Configurar Endpoints (`api_app/api.py`)
Implementa la lógica del CRUD usando el `router`.
```python
from ninja import Router
from django.contrib.auth.models import User
from .schemas import UserCreateSchema, UserOutSchema

router = Router(tags=["Autenticación"])

@router.post("/register", response=UserOutSchema)
def register_user(request, data: UserCreateSchema):
    user = User.objects.create_user(
        username=data.username,
        email=data.email,
        password=data.password
    )
    return user

@router.get("/users", response=list[UserOutSchema])
def list_users(request):
    return User.objects.all()

@router.put("/users/{user_id}", response=UserOutSchema)
def update_user(request, user_id: int, data: UserCreateSchema):
    user = User.objects.get(id=user_id)
    user.username = data.username
    user.email = data.email
    user.set_password(data.password)
    user.save()
    return user

@router.delete("/users/{user_id}")
def delete_user(request, user_id: int):
    user = User.objects.get(id=user_id)
    user.delete()
    return {"success": True}

@router.patch("/users/{user_id}/toggle-active")
def toggle_user_active(request, user_id: int):
    user = User.objects.get(id=user_id)
    user.is_active = not user.is_active
    user.save()
    return {"id": user.id, "is_active": user.is_active}
```

---

## 🧪 Fase 3: Pruebas de la API (Postman / Swagger)

Antes de ir al frontend, debemos verificar que nuestros servicios funcionan.

### 1. Documentación Interactiva
Entra a [http://127.0.0.1:8000/api/docs](http://127.0.0.1:8000/api/docs) para probar los endpoints con la interfaz de Swagger.

### 2. Pruebas con Postman / Insomnia

| Endpoint | Método | URL | Body (JSON) |
| :--- | :--- | :--- | :--- |
| **Registro** | `POST` | `/api/auth/register` | `{"username":"...", "email":"...", "password":"..."}` |
| **Listar** | `GET` | `/api/auth/users` | *(Vacío)* |
| **Actualizar** | `PUT` | `/api/auth/users/1` | `{"username":"...", ...}` |
| **Eliminar** | `DELETE` | `/api/auth/users/1` | *(Vacío)* |
| **Deshabilitar** | `PATCH` | `/api/auth/users/1/toggle-active` | *(Vacío)* |

**Ejemplo de Body para Registro:**
```json
{
    "username": "admin",
    "email": "admin@ejemplo.com",
    "password": "password123"
}
```

---

## ⚛️ Fase 4: Frontend - React + Vite

### 1. Inicializar Frontend (Si no está creado)
```bash
cd ../frontend
npm install
npm run dev
```

### 2. Conectar con el Backend
En `src/App.jsx`, utiliza `fetch` para consumir tus nuevos endpoints de Django Ninja.

---

## 🔍 Fase 5: Auditoría y Calidad
Asegura que tu código sigue las mejores prácticas:
```bash
cd backend
ruff check . --fix
```
