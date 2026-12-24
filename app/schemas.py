import re
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

_SYMBOL_PATTERN = re.compile(r"^[A-Z0-9][A-Z0-9.\-]{0,9}$")


def _normalize_symbol(value: str) -> str:
    symbol = value.strip().upper()
    if not _SYMBOL_PATTERN.fullmatch(symbol):
        raise ValueError("symbol must be 1-10 characters using letters, numbers, dots, or dashes")
    return symbol


class StockNewsRequest(BaseModel):
    symbol: str
    start_date: date | None = None
    end_date: date | None = None
    limit: int = Field(default=10, ge=1, le=50)

    @field_validator("symbol")
    @classmethod
    def validate_symbol(cls, value: str) -> str:
        return _normalize_symbol(value)

    @model_validator(mode="after")
    def validate_date_range(self):
        if self.start_date and self.end_date and self.start_date > self.end_date:
            raise ValueError("start_date must be before or equal to end_date")
        return self


class HistoricalPricesRequest(BaseModel):
    symbol: str
    start_date: date
    end_date: date

    @field_validator("symbol")
    @classmethod
    def validate_symbol(cls, value: str) -> str:
        return _normalize_symbol(value)

    @model_validator(mode="after")
    def validate_date_range(self):
        if self.start_date > self.end_date:
            raise ValueError("start_date must be before or equal to end_date")
        return self


class StockMovementRequest(HistoricalPricesRequest):
    pass


class AgentHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=8000)


class AgentRunRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    history: list[AgentHistoryMessage] | None = None
