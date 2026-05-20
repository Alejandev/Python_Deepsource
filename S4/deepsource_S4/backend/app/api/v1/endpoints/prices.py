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
