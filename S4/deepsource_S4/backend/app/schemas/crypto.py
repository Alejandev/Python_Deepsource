from datetime import datetime

from pydantic import BaseModel, Field


class PriceInfo(BaseModel):
    price: float
    source: str
    symbol: str = "BTCUSDT"
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class CryptoResponse(BaseModel):
    symbol: str
    average_price: float
    details: dict[str, float | None]
    fastest_source: str
    execution_time: float
