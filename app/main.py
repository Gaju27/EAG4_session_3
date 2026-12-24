from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.exceptions import ExternalAPIError, InvalidToolInputError, LLMError, MissingAPIKeyError
from app.schemas import (
    AgentRunRequest,
    HistoricalPricesRequest,
    StockMovementRequest,
    StockNewsRequest,
)
from app.services import agent, stock_tools

app = FastAPI(title="Stock Research Agent API", version="0.1.0")


@app.exception_handler(MissingAPIKeyError)
async def missing_api_key_handler(request: Request, exc: MissingAPIKeyError):
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(ExternalAPIError)
async def external_api_error_handler(request: Request, exc: ExternalAPIError):
    return JSONResponse(status_code=502, content={"detail": str(exc)})


@app.exception_handler(LLMError)
async def llm_error_handler(request: Request, exc: LLMError):
    return JSONResponse(status_code=502, content={"detail": str(exc)})


@app.exception_handler(InvalidToolInputError)
async def invalid_tool_input_handler(request: Request, exc: InvalidToolInputError):
    return JSONResponse(status_code=400, content={"detail": str(exc)})


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/tools/stock-news")
async def stock_news(payload: StockNewsRequest):
    return await stock_tools.get_stock_news(
        symbol=payload.symbol,
        start_date=payload.start_date,
        end_date=payload.end_date,
        limit=payload.limit,
    )


@app.post("/tools/historical-prices")
async def historical_prices(payload: HistoricalPricesRequest):
    return await stock_tools.get_historical_stock_prices(
        symbol=payload.symbol,
        start_date=payload.start_date,
        end_date=payload.end_date,
    )


@app.post("/tools/stock-movement")
async def stock_movement(payload: StockMovementRequest):
    return await stock_tools.calculate_stock_movement(
        symbol=payload.symbol,
        start_date=payload.start_date,
        end_date=payload.end_date,
    )


@app.post("/agent/run")
async def run_agent(payload: AgentRunRequest):
    return await agent.run_agent(
        payload.prompt,
        history=[m.model_dump() for m in payload.history] if payload.history else None,
    )
