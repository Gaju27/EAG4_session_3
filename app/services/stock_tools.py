from datetime import date, timedelta

from app.config import Settings, get_settings
from app.exceptions import InvalidToolInputError, MissingAPIKeyError
from app.services.alpha_vantage import AlphaVantageService
from app.services.google_news import GoogleNewsService


def get_news_service(settings: Settings) -> GoogleNewsService:
    return GoogleNewsService(timeout_seconds=settings.request_timeout_seconds)


def get_alpha_vantage_service(settings: Settings) -> AlphaVantageService:
    if not settings.alpha_vantage_api_key:
        raise MissingAPIKeyError("ALPHAVANTAGE_API_KEY is not configured")
    return AlphaVantageService(
        api_key=settings.alpha_vantage_api_key,
        timeout_seconds=settings.request_timeout_seconds,
    )


async def get_stock_news(
    symbol: str,
    start_date: date | None = None,
    end_date: date | None = None,
    limit: int = 10,
) -> dict:
    settings = get_settings()

    symbol = symbol.strip().upper()
    if not symbol:
        raise InvalidToolInputError("symbol is required")
    if limit < 1:
        raise InvalidToolInputError("limit must be at least 1")

    end = end_date or date.today()
    start = start_date or end - timedelta(days=settings.default_news_lookback_days)
    if start > end:
        raise InvalidToolInputError("start_date must be before or equal to end_date")

    service = get_news_service(settings)
    news = await service.get_company_news(
        symbol=symbol,
        start_date=start,
        end_date=end,
        limit=limit,
    )
    return {
        "symbol": symbol,
        "start_date": start.isoformat(),
        "end_date": end.isoformat(),
        "count": len(news),
        "news": news,
    }


async def get_historical_stock_prices(
    symbol: str,
    start_date: date,
    end_date: date,
) -> dict:
    settings = get_settings()

    symbol = symbol.strip().upper()
    if not symbol:
        raise InvalidToolInputError("symbol is required")
    if start_date > end_date:
        raise InvalidToolInputError("start_date must be before or equal to end_date")

    service = get_alpha_vantage_service(settings)
    prices = await service.get_daily_prices(
        symbol=symbol,
        start_date=start_date,
        end_date=end_date,
    )
    return {
        "symbol": symbol,
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "count": len(prices),
        "prices": prices,
    }


async def calculate_stock_movement(
    symbol: str,
    start_date: date,
    end_date: date,
) -> dict:
    price_data = await get_historical_stock_prices(symbol, start_date, end_date)
    prices = price_data["prices"]
    if len(prices) < 2:
        raise InvalidToolInputError(
            "At least two trading days of price data are required to calculate movement"
        )

    metrics = calculate_movement_metrics(prices)
    return {
        "symbol": price_data["symbol"],
        "start_date": price_data["start_date"],
        "end_date": price_data["end_date"],
        "trading_days": metrics["trading_days"],
        "first_close": metrics["first_close"],
        "last_close": metrics["last_close"],
        "absolute_change": metrics["absolute_change"],
        "percent_change": metrics["percent_change"],
        "high": metrics["high"],
        "high_date": metrics["high_date"],
        "low": metrics["low"],
        "low_date": metrics["low_date"],
        "average_daily_return_percent": metrics["average_daily_return_percent"],
        "max_daily_gain_percent": metrics["max_daily_gain_percent"],
        "max_daily_loss_percent": metrics["max_daily_loss_percent"],
        "positive_days": metrics["positive_days"],
        "negative_days": metrics["negative_days"],
    }


def calculate_movement_metrics(prices: list[dict]) -> dict:
    if len(prices) < 2:
        raise InvalidToolInputError(
            "At least two trading days of price data are required to calculate movement"
        )

    ordered = sorted(prices, key=lambda item: item["date"])
    first = ordered[0]
    last = ordered[-1]
    first_close = float(first["close"])
    last_close = float(last["close"])
    if first_close == 0:
        raise InvalidToolInputError("First close price cannot be zero")

    absolute_change = last_close - first_close
    percent_change = (absolute_change / first_close) * 100

    high_point = max(ordered, key=lambda item: _ohlc_value(item, "high"))
    low_point = min(ordered, key=lambda item: _ohlc_value(item, "low"))

    daily_returns = []
    for previous, current in zip(ordered, ordered[1:]):
        previous_close = float(previous["close"])
        current_close = float(current["close"])
        if previous_close == 0:
            continue
        daily_returns.append(((current_close - previous_close) / previous_close) * 100)

    return {
        "trading_days": len(ordered),
        "first_close": round(first_close, 6),
        "last_close": round(last_close, 6),
        "absolute_change": round(absolute_change, 6),
        "percent_change": round(percent_change, 6),
        "high": round(_ohlc_value(high_point, "high"), 6),
        "high_date": high_point["date"],
        "low": round(_ohlc_value(low_point, "low"), 6),
        "low_date": low_point["date"],
        "average_daily_return_percent": round(
            sum(daily_returns) / len(daily_returns), 6
        )
        if daily_returns
        else 0.0,
        "max_daily_gain_percent": round(max(daily_returns), 6) if daily_returns else 0.0,
        "max_daily_loss_percent": round(min(daily_returns), 6) if daily_returns else 0.0,
        "positive_days": sum(1 for value in daily_returns if value > 0),
        "negative_days": sum(1 for value in daily_returns if value < 0),
    }


def _ohlc_value(item: dict, key: str) -> float:
    value = item.get(key)
    if value is None:
        value = item["close"]
    return float(value)
