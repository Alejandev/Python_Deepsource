# 🚀 FastAPI Boilerplate: Sesión 4 (Crypto Aggregator)

Este proyecto es el punto de partida para construir un agregador de precios de criptomonedas de alto rendimiento.

## 🛠️ Configuración del Entorno

1. **Crear el entorno virtual:**
   ```bash
   python -m venv .venv
   ```

2. **Activar el entorno:**
   - **Windows:** `.venv\Scripts\activate`
   - **Mac/Linux:** `source .venv/bin/activate`

3. **Instalar dependencias:**
   ```bash
   pip install -r requirements.txt -r requirements-dev.txt
   ```

4. **Configurar entorno:**
   ```bash
   cp .env.example .env
   ```

## 🚀 Ejecución
```bash
uvicorn app.main:app --reload
```

## 🎯 Retos para la Clase
- [ ] Implementar la lógica de `asyncio.gather` en `app/services/crypto_service.py`.
- [ ] Completar la validación de tokens JWT en `app/core/security.py`.
- [ ] Normalizar las respuestas de diferentes APIs en un solo Schema de Pydantic.
- [ ] Asegurar que el linter `ruff` no reporte errores.

## 🧪 Testing
```bash
pytest
```
