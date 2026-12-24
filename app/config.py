from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    finnhub_api_key: str | None = None
    alpha_vantage_api_key: str | None = Field(default=None, validation_alias="ALPHAVANTAGE_API_KEY")
    request_timeout_seconds: float = 10.0
    default_news_lookback_days: int = 7

    llm_base_url: str = "https://api.openai.com/v1"
    llm_api_key: str | None = None
    llm_model: str = "gpt-4o-mini"
    llm_temperature: float = 0.2
    llm_max_tokens: int | None = None
    llm_timeout_seconds: float = 30.0
    agent_max_iterations: int = 8


@lru_cache
def get_settings() -> Settings:
    return Settings()
