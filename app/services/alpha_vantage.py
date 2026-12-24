import asyncio
from datetime import date

import httpx

from app.exceptions import ExternalAPIError


class AlphaVantageService:
    BASE_URL = "https://www.alphavantage.co/query"

    def __init__(self, api_key: str, timeout_seconds: float = 10.0):
        self.api_key = api_key
        self.timeout_seconds = timeout_seconds

    async def get_daily_prices(
        self,
        symbol: str,
        start_date: date,
        end_date: date,
        retry: bool = True,
    ) -> list[dict]:
        params = {
            "function": "TIME_SERIES_DAILY",
            "symbol": symbol.upper(),
            "outputsize": "compact",
            "apikey": self.api_key,
            "datatype": "json",
        }

        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                response = await client.get(self.BASE_URL, params=params)
                response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            raise ExternalAPIError(
                f"Alpha Vantage API returned HTTP {exc.response.status_code}"
            ) from exc
        except httpx.RequestError as exc:
            raise ExternalAPIError("Failed to connect to Alpha Vantage API") from exc

        try:
            payload = response.json()
        except ValueError as exc:
            raise ExternalAPIError("Alpha Vantage API returned invalid JSON") from exc

        if not isinstance(payload, dict):
            raise ExternalAPIError("Unexpected Alpha Vantage API response")

        for key in ("Error Message", "Information", "Note"):
            if key in payload:
                message = str(payload[key])
                if retry and self._is_rate_limit(message):
                    await asyncio.sleep(1.2)
                    return await self.get_daily_prices(
                        symbol, start_date, end_date, retry=False
                    )
                raise ExternalAPIError(f"Alpha Vantage API error: {payload[key]}")

        time_series = payload.get("Time Series (Daily)")
        if not isinstance(time_series, dict):
            raise ExternalAPIError("Alpha Vantage response did not contain daily price data")

        prices = []
        for date_string, values in time_series.items():
            try:
                trade_date = date.fromisoformat(date_string)
            except (TypeError, ValueError):
                continue
            if not start_date <= trade_date <= end_date:
                continue
            if not isinstance(values, dict):
                continue

            close = self._to_float(values.get("4. close"))
            if close is None:
                continue

            prices.append(
                {
                    "date": trade_date.isoformat(),
                    "open": self._to_float(values.get("1. open")),
                    "high": self._to_float(values.get("2. high")),
                    "low": self._to_float(values.get("3. low")),
                    "close": close,
                    "volume": self._to_int(values.get("5. volume")),
                }
            )

        prices.sort(key=lambda item: item["date"])
        return prices

    @staticmethod
    def _is_rate_limit(message: str) -> bool:
        lowered = message.lower()
        return (
            "spreading out" in lowered
            or "rate limit" in lowered
            or "requests per second" in lowered
            or "per second" in lowered
        )

    @staticmethod
    def _to_float(value):
        if value in (None, ""):
            return None
        try:
            return float(value)
        except (TypeError, ValueError):
            return None

    @staticmethod
    def _to_int(value):
        if value in (None, ""):
            return None
        try:
            return int(float(value))
        except (TypeError, ValueError):
            return None
