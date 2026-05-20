## Fase -1: Requisitos Previos (Opcional pero Recomendado)

Si quieres gestionar múltiples versiones de Python de forma profesional, recomendamos usar `pyenv`.

### -1.1 Instalar pyenv
*   **Windows (PowerShell):**
    ```powershell
    Invoke-WebRequest -UseBasicParsing -Uri "https://raw.githubusercontent.com/pyenv-win/pyenv-win/master/pyenv-win/install-pyenv-win.ps1" | Invoke-Expression
    ```
*   **macOS (Homebrew):**
    ```bash
    brew update
    brew install pyenv
    ```

### -1.2 Instalar una versión de Python con pyenv
Una vez instalado `pyenv`, puedes bajar la versión que necesites:
```bash
# Listar versiones disponibles para instalar
pyenv install --list

# Instalar la versión 3.12.9
pyenv install 3.12.9

# Refrescar versiones (necesario en Windows)
pyenv rehash
```

### -1.3 Instalación Manual (Sin pyenv)
Si prefieres no usar un gestor de versiones, instala Python directamente:
*   **Windows (PowerShell):**
    ```powershell
    winget install Python.Python.3.12
    ```
*   **macOS (Terminal):**
    ```bash
    brew install python
    ```

---

## Fase 0: Inicialización del Proyecto y Entorno

### 0.1 Crear carpeta raíz y seleccionar Python
```bash
# 1. Crear y entrar a la carpeta del proyecto
mkdir flaskapi
cd flaskapi

# 2. Seleccionar versión de Python (Opcional)
# Si usas pyenv:
pyenv local 3.12.9

# Si NO usas pyenv, simplemente verifica que tengas Python 3.10+ instalado:
python --version
```

> **Nota:** `pyenv` es opcional. Si no lo tienes, asegúrate de tener una versión de Python moderna instalada globalmente.

### 0.2 Configurar Entorno Virtual (Aislamiento)
```bash
# 3. Crear el entorno virtual
python -m venv .venv

# 4. Activar el entorno
# En Windows (Git Bash / PowerShell):
source .venv/Scripts/activate

# En macOS / Linux:
source .venv/bin/activate

# 5. Instalar dependencias base
pip install flask flask-sqlalchemy pydantic email-validator ruff
```

> **Tip Mac:** Si el comando `python` no te funciona, intenta usar `python3` y `pip3`.

---

## Fase 1: Arquitectura y Estructura (Arquetipo)

### 1.1 Crear estructura de directorios
Desde la raíz `flaskapi`, ejecutar para crear el esqueleto:
```bash
mkdir -p app/blueprints app/models app/services
touch app/__init__.py 
touch app/blueprints/health.py
touch app/blueprints/user.py
touch main.py
```

### 1.2 Propósito de los archivos clave
*   **`app/`**: Contiene todo el código fuente (Core).
*   **`app/__init__.py`**: Convierte la carpeta en paquete y contiene la **Application Factory**.
*   **`main.py`**: Punto de entrada que arranca el servidor.

---

## Fase 2: Implementación de la Factoría

### 2.1 Configurar el Application Factory (`app/__init__.py`)
El patrón **Application Factory** consiste en encapsular la creación de la app dentro de una función (`create_app`) en lugar de usar una instancia global.

*   **¿Por qué lo usamos?**
    *   **Testing:** Permite crear instancias aisladas de la app para cada prueba unitaria.
    *   **Configuración Dinámica:** Facilita el cambio entre entornos (desarrollo, producción, testing).
    *   **Orden:** Evita el problema de las "importaciones circulares", un error común en Flask cuando el proyecto crece.

```python
from flask import Flask

def create_app():
    app = Flask(__name__)
    app.config['SECRET_KEY'] = 'dev'

    # Registro de Blueprints
    from .blueprints.health import health_bp
    app.register_blueprint(health_bp)
    
    return app
```

### 2.2 Configurar el Punto de Entrada (`main.py`)
```python
from app import create_app

app = create_app()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

---

## Fase 3: Modularidad (Blueprints)

La carpeta **`app/blueprints/`** actúa como la capa de **Controladores/Rutas**. En ella definiremos los puntos de entrada (endpoints) de nuestra API, organizándolos por recurso.

Un **Blueprint** es una forma de organizar un grupo de vistas (rutas) y otros componentes de la aplicación. En lugar de registrar todas las rutas directamente en el objeto `app`, las agrupamos en módulos lógicos.

*   **¿Por qué usarlos?**
    *   **Modularidad:** Divide tu aplicación en componentes independientes (ej: `auth`, `users`, `products`).
    *   **Organización:** Mantiene el archivo principal limpio y evita archivos de código gigantescos.
    *   **Reutilización:** Un blueprint puede ser registrado múltiples veces con diferentes prefijos de URL.

### 3.1 Crear el Blueprint de Salud (`app/blueprints/health.py`)
```python
from flask import Blueprint, jsonify

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200
```

### 3.2 Registro con Prefijo de URL
En `app/__init__.py`, podemos organizar nuestras rutas usando prefijos. Esto es ideal para versionar APIs (ej: `/api/v1`).

```python
app.register_blueprint(health_bp, url_prefix='/api/v1')
```

---

## Fase 4: Contexto de Aplicación y Request

Flask utiliza **objetos proxy** globales que solo son accesibles cuando hay una petición activa o dentro del contexto de la app.

*   **`request`**: Contiene toda la información de la petición HTTP entrante (headers, IP, JSON, argumentos).
*   **`current_app`**: Referencia a la instancia de la aplicación que está corriendo (útil dentro de blueprints para acceder a configuraciones).

### 4.1 Usando el objeto `request` (`app/blueprints/health.py`)
```python
from flask import request

@health_bp.route('/health')
def health_check():
    return {
        "status": "healthy",
        "ip": request.remote_addr
    }
```

---

## Fase 5: Flujo de una Solicitud (Request Flow)

Es vital entender el camino que recorre la información en nuestra arquitectura:
1.  **Blueprint**: Captura la ruta y recibe la petición.
2.  **Validación (Pydantic)**: Se asegura de que los datos sean correctos antes de seguir.
3.  **Service**: (Próximamente) Donde vive la lógica de negocio.
4.  **Model**: (Próximamente) Interacción con la base de datos (SQLAlchemy).
5.  **Respuesta**: Se devuelve el JSON al cliente.

---

## Fase 6: Validación con Pydantic

Integrar Pydantic nos permite validar el `body` de las peticiones antes de procesarlas.

### 6.1 Crear el Schema (`app/schemas/user.py`)
```python
from pydantic import BaseModel, EmailStr, Field

class UserSchema(BaseModel):
    name: str = Field(..., min_length=3)
    email: EmailStr
    age: int = Field(..., ge=18)
```

### 6.2 Implementar Validación en el Blueprint (`app/blueprints/user.py`)
```python
from flask import Blueprint, request, jsonify
from pydantic import ValidationError
from ..schemas.user import UserSchema

user_bp = Blueprint('user', __name__)

@user_bp.route('/users', methods=['POST'])
def create_user():
    try:
        data = request.get_json()
        # Validar datos
        user = UserSchema(**data)
        return jsonify({"message": "Validado", "data": user.model_dump()}), 201
    except ValidationError as e:
        return jsonify({"error": e.errors()}), 400
```

### 6.3 Registrar el Blueprint
En `app/__init__.py`:
```python
from .blueprints.user import user_bp
app.register_blueprint(user_bp, url_prefix='/api/v1')
```

---

---

## Fase 7: Pruebas y Auditoría

### 7.1 Arrancar el servidor
```bash
python main.py
```

### 7.2 Probar Endpoints con `curl`

**A. Verificar salud del servidor (GET):**
```bash
curl http://127.0.0.1:5000/api/v1/health
```

**B. Crear un usuario válido (POST):**
```bash
curl -X POST http://127.0.0.1:5000/api/v1/users \
-H "Content-Type: application/json" \
-d '{"name": "Alejandro", "email": "ale@example.com", "age": 25}'
```

**C. Probar error de validación (POST con datos inválidos):**
```bash
curl -X POST http://127.0.0.1:5000/api/v1/users \
-H "Content-Type: application/json" \
-d '{"name": "Al", "email": "correo-invalido", "age": 10}'
```

```json
{"name": "Al", "email": "correo-invalido", "age": 10}
```

### 7.3 Auditoría de Calidad
Ejecuta Ruff para asegurar que el código sigue las mejores prácticas:
```bash
ruff check . --fix
```

---

## Fase 8: Persistencia (SQLAlchemy)

El ORM nos permite interactuar con la base de datos usando clases de Python en lugar de SQL puro.

### 8.1 Configurar SQLAlchemy (`app/__init__.py`)
Añadimos la configuración de SQLite y vinculamos la extensión.

```python
from flask import Flask
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = "dev"
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///project.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)

    # Registro de Blueprints
    from .blueprints.health import health_bp
    from .blueprints.user import user_bp

    app.register_blueprint(health_bp, url_prefix="/api/v1")
    app.register_blueprint(user_bp, url_prefix="/api/v1")

    return app

```
### 8.2 Agregar el modelo de datos `user` (`app/models/user.py`)

```python
from .. import db

class UserModel(db.Model):
    __tablename__ = "users"
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    age = db.Column(db.Integer, nullable=False)

    def __repr__(self):
        return f"<User {self.name}>"

```

### 8.3 Integrar Persistencia en el Blueprint (`app/blueprints/user.py`)
Modificamos la ruta para guardar los datos tras la validación.

```python
from .. import db
from ..models.user import UserModel

@user_bp.route('/users', methods=['POST'])
def create_user():
    try:
        data = request.get_json()
        user = UserSchema(**data)
        
        # Guardar en DB
        new_user = UserModel(
            name=user.name,
            email=user.email,
            age=user.age
        )
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({"message": "Usuario creado", "id": new_user.id}), 201
    except ValidationError as e:
        return jsonify({"error": e.errors()}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Error interno"}), 500
```

---

## Fase 9: Inicialización de la Base de Datos

Antes de poder guardar datos, debemos crear las tablas en el archivo SQLite.

### 9.1 Crear tablas desde la terminal
Con el entorno virtual activo, ejecuta:
```bash
python -c "from app import create_app, db; app = create_app(); app.app_context().push(); db.create_all()"
```

---

## Fase 10: Consultas (Read)

### 10.1 Listar Usuarios (`app/blueprints/user.py`)
Podemos añadir una ruta para ver los usuarios guardados:

```python
@user_bp.route("/users", methods=["GET"])
def get_users():
    users = UserModel.query.all()
    users_list = [
        {"id": u.id, "name": u.name, "email": u.email, "age": u.age} for u in users
    ]
    return jsonify(users_list)
```

**Probar Listado (GET):**
```bash
curl http://127.0.0.1:5000/api/v1/users
```
