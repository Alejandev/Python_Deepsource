# app/services/crypto_service.py
import asyncio
import time
from typing import Any

import httpx

from app.core.config import settings


class CryptoService:
    # Mapeo de símbolos para cada API
    SYMBOL_MAP = {
        "BTC": {"binance": "BTCUSDT", "coingecko": "bitcoin", "kraken": "XXBTZUSD"},
        "ETH": {"binance": "ETHUSDT", "coingecko": "ethereum", "kraken": "XETHZUSD"},
    }

    async def get_binance_price(
        self, client: httpx.AsyncClient, symbol: str
    ) -> float | None:
        start = time.perf_counter()
        try:
            api_symbol = self.SYMBOL_MAP.get(symbol, {}).get("binance")
            if not api_symbol:
                return None

            response = await client.get(
                f"{settings.BINANCE_API_URL}?symbol={api_symbol}"
            )
            if response.status_code != 200:
                print(
                    f"ERROR: Binance | Status: {response.status_code} | {response.text}"
                )
                return None

            data = response.json()
            price = float(data["price"])
            elapsed = time.perf_counter() - start
            print(f"DEBUG: Binance | {symbol} | {price} | {elapsed:.4f}s")
            return price
        except Exception as e:
            print(f"ERROR: Binance | Exception: {str(e)}")
            return None

    async def get_coingecko_price(
        self, client: httpx.AsyncClient, symbol: str
    ) -> float | None:
        start = time.perf_counter()
        try:
            api_symbol = self.SYMBOL_MAP.get(symbol, {}).get("coingecko")
            if not api_symbol:
                return None

            response = await client.get(
                f"{settings.COINGECKO_API_URL}?ids={api_symbol}&vs_currencies=usd"
            )
            if response.status_code != 200:
                print(
                    f"ERROR: CoinGecko | Status: {response.status_code} | {response.text}"
                )
                return None

            data = response.json()
            price = float(data[api_symbol]["usd"])
            elapsed = time.perf_counter() - start
            print(f"DEBUG: CoinGecko | {symbol} | {price} | {elapsed:.4f}s")
            return price
        except Exception as e:
            print(f"ERROR: CoinGecko | Exception: {str(e)}")
            return None

    async def get_kraken_price(
        self, client: httpx.AsyncClient, symbol: str
    ) -> float | None:
        start = time.perf_counter()
        try:
            api_symbol = self.SYMBOL_MAP.get(symbol, {}).get("kraken")
            if not api_symbol:
                return None

            response = await client.get(f"{settings.KRAKEN_API_URL}?pair={api_symbol}")
            if response.status_code != 200:
                print(
                    f"ERROR: Kraken | Status: {response.status_code} | {response.text}"
                )
                return None

            data = response.json()
            result = data["result"]
            pair_data = list(result.values())[0]
            price = float(pair_data["c"][0])
            elapsed = time.perf_counter() - start
            print(f"DEBUG: Kraken | {symbol} | {price} | {elapsed:.4f}s")
            return price
        except Exception as e:
            print(f"ERROR: Kraken | Exception: {str(e)}")
            return None

    async def fetch_all_prices(self, symbol: str) -> dict[str, Any]:
        symbol = symbol.upper()
        start_time = time.perf_counter()

        async with httpx.AsyncClient(timeout=5.0) as client:
            # 1. Creamos las tareas (sin ejecutarlas aún)
            tasks = [
                self.get_binance_price(client, symbol),
                self.get_coingecko_price(client, symbol),
                self.get_kraken_price(client, symbol),
            ]

            # 2. Ejecutamos TODAS en paralelo usando asyncio.gather
            # return_exceptions=True evita que un fallo en una API tire abajo todo el proceso
            results = await asyncio.gather(*tasks, return_exceptions=True)

        end_time = time.perf_counter()

        # 3. Procesamos resultados
        prices = {
            "binance": results[0] if isinstance(results[0], float) else None,
            "coingecko": results[1] if isinstance(results[1], float) else None,
            "kraken": results[2] if isinstance(results[2], float) else None,
        }

        return {
            "symbol": symbol,
            "prices": prices,
            "execution_time": end_time - start_time,
        }


crypto_service = CryptoService()
