from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.exceptions import InvalidToolInputError
from app.main import app
from app.services import stock_tools
from app.services.stock_tools import calculate_movement_metrics

client = TestClient(app)


def test_calculate_movement_metrics():
    prices = [
        {"date": "2024-01-04", "open": 108.0, "high": 109.0, "low": 100.0, "close": 101.0, "volume": 1300},
        {"date": "2024-01-02", "open": 100.0, "high": 105.0, "low": 99.0, "close": 104.0, "volume": 1000},
        {"date": "2024-01-03", "open": 104.0, "high": 110.0, "low": 103.0, "close": 108.0, "volume": 1200},
    ]

    metrics = calculate_movement_metrics(prices)

    assert metrics["trading_days"] == 3
    assert metrics["first_close"] == pytest.approx(104.0)
    assert metrics["last_close"] == pytest.approx(101.0)
    assert metrics["percent_change"] == pytest.approx(-2.884615)
    assert metrics["high"] == pytest.approx(110.0)
    assert metrics["high_date"] == "2024-01-03"
    assert metrics["low"] == pytest.approx(99.0)
    assert metrics["low_date"] == "2024-01-02"
    assert metrics["positive_days"] == 1
    assert metrics["negative_days"] == 1


def test_calculate_movement_metrics_requires_two_prices():
    with pytest.raises(InvalidToolInputError):
        calculate_movement_metrics([{"date": "2024-01-02", "close": 100.0}])


def test_stock_movement_endpoint(monkeypatch):
    async def fake_get_historical_stock_prices(symbol, start_date, end_date):
        return {
            "symbol": symbol,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
            "count": 2,
            "prices": [
                {"date": "2024-01-02", "open": 99.0, "high": 101.0, "low": 98.0, "close": 100.0, "volume": 1000},
                {"date": "2024-01-03", "open": 100.0, "high": 111.0, "low": 99.0, "close": 110.0, "volume": 1100},
            ],
        }

    monkeypatch.setattr(stock_tools, "get_historical_stock_prices", fake_get_historical_stock_prices)

    response = client.post(
        "/tools/stock-movement",
        json={"symbol": "aapl", "start_date": "2024-01-01", "end_date": "2024-01-31"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["symbol"] == "AAPL"
    assert data["trading_days"] == 2
    assert data["percent_change"] == pytest.approx(10.0)
    assert data["high"] == pytest.approx(111.0)
    assert data["low"] == pytest.approx(98.0)


def test_historical_prices_rejects_invalid_date_range():
    response = client.post(
        "/tools/historical-prices",
        json={"symbol": "AAPL", "start_date": "2024-02-01", "end_date": "2024-01-01"},
    )

    assert response.status_code == 422


def test_stock_news_rejects_invalid_symbol():
    response = client.post("/tools/stock-news", json={"symbol": "!!!", "limit": 5})

    assert response.status_code == 422
