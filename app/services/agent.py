import json
from datetime import date

from app.config import Settings, get_settings
from app.exceptions import InvalidToolInputError, LLMError, StockToolError
from app.schemas import HistoricalPricesRequest, StockMovementRequest, StockNewsRequest
from app.services import stock_tools
from app.services.llm import LLMClient

SYSTEM_PROMPT = "You are a stock research agent. Use tools when needed, then answer concisely."
MAX_AGENT_ITERATIONS = 8

TOOL_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "get_stock_news",
            "description": "Get recent news articles for a stock symbol.",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbol": {"type": "string", "description": "Stock ticker symbol."},
                    "start_date": {"type": "string", "format": "date"},
                    "end_date": {"type": "string", "format": "date"},
                    "limit": {"type": "integer", "minimum": 1, "maximum": 50, "default": 10},
                },
                "required": ["symbol"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_historical_stock_prices",
            "description": "Get daily historical OHLCV prices for a stock symbol.",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbol": {"type": "string", "description": "Stock ticker symbol."},
                    "start_date": {"type": "string", "format": "date"},
                    "end_date": {"type": "string", "format": "date"},
                },
                "required": ["symbol", "start_date", "end_date"],
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "calculate_stock_movement",
            "description": "Calculate price movement metrics for a stock over a date range.",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbol": {"type": "string", "description": "Stock ticker symbol."},
                    "start_date": {"type": "string", "format": "date"},
                    "end_date": {"type": "string", "format": "date"},
                },
                "required": ["symbol", "start_date", "end_date"],
                "additionalProperties": False,
            },
        },
    },
]


def get_llm_client(settings: Settings) -> LLMClient:
    return LLMClient(
        base_url=settings.llm_base_url,
        api_key=settings.llm_api_key,
        model=settings.llm_model,
        timeout_seconds=settings.llm_timeout_seconds,
        temperature=settings.llm_temperature,
        max_tokens=settings.llm_max_tokens,
    )


async def run_agent(prompt: str, max_iterations: int | None = None, history: list[dict] | None = None) -> dict:
    if not prompt.strip():
        raise InvalidToolInputError("prompt is required")

    settings = get_settings()
    iterations = settings.agent_max_iterations if max_iterations is None else max_iterations
    iterations = max(1, min(iterations, MAX_AGENT_ITERATIONS))

    client = get_llm_client(settings)
    prior_messages = []
    for item in (history or [])[-12:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = item.get("content")
        if role in ("user", "assistant") and isinstance(content, str) and content.strip():
            prior_messages.append({"role": role, "content": content[:4000]})
    messages = [
        {"role": "system", "content": f"{SYSTEM_PROMPT} Today's date is {date.today().isoformat()}."},
        *prior_messages,
        {"role": "user", "content": prompt},
    ]
    trace = []
    status = "max_iterations"
    final_answer = None
    last_content = ""

    for iteration in range(1, iterations + 1):
        response = await client.chat_completion(messages=messages, tools=TOOL_DEFINITIONS)
        choices = response.get("choices") if isinstance(response, dict) else None
        if not choices or not isinstance(choices[0], dict):
            raise LLMError("LLM response did not contain choices")

        choice = choices[0]
        message = choice.get("message") if isinstance(choice.get("message"), dict) else {}
        content = _extract_content(message)
        raw_tool_calls = message.get("tool_calls") or []

        pending_tool_calls = []
        for index, tool_call in enumerate(raw_tool_calls):
            if not isinstance(tool_call, dict):
                continue
            function = tool_call.get("function") if isinstance(tool_call.get("function"), dict) else {}
            name = function.get("name") or "unknown"
            raw_arguments = function.get("arguments")
            try:
                arguments = _parse_tool_arguments(raw_arguments)
                argument_error = None
            except InvalidToolInputError as exc:
                arguments = {"_raw": raw_arguments}
                argument_error = str(exc)

            call_id = tool_call.get("id") or f"call_{iteration}_{index}"
            arguments_string = (
                raw_arguments
                if isinstance(raw_arguments, str)
                else json.dumps(arguments if argument_error is None else {"_raw": raw_arguments})
            )
            assistant_function = dict(function) if isinstance(function, dict) else {}
            assistant_function["name"] = name
            assistant_function["arguments"] = arguments_string
            pending_tool_calls.append(
                {
                    "id": call_id,
                    "name": name,
                    "arguments": arguments,
                    "argument_error": argument_error,
                    "assistant_tool_call": {
                        **tool_call,
                        "id": call_id,
                        "type": tool_call.get("type") or "function",
                        "function": assistant_function,
                    },
                }
            )

        llm_response_trace = {
            "finish_reason": choice.get("finish_reason"),
            "content": content,
            "tool_calls": [
                {"id": item["id"], "name": item["name"], "arguments": item["arguments"]}
                for item in pending_tool_calls
            ],
        }

        assistant_message = {"role": "assistant", "content": content if content else None}
        if pending_tool_calls:
            assistant_message["tool_calls"] = [
                item["assistant_tool_call"] for item in pending_tool_calls
            ]
        messages.append(assistant_message)

        if not pending_tool_calls:
            trace.append({"iteration": iteration, "llm_response": llm_response_trace, "tool_results": []})
            status = "completed"
            final_answer = content
            break

        tool_results = []
        for item in pending_tool_calls:
            if item["argument_error"]:
                output = {"error": item["argument_error"]}
                error = item["argument_error"]
                is_error = True
            else:
                output, error, is_error = await _execute_tool_call(item["name"], item["arguments"])

            tool_results.append(
                {
                    "tool_call_id": item["id"],
                    "name": item["name"],
                    "input": item["arguments"],
                    "output": output,
                    "error": error,
                    "is_error": is_error,
                }
            )
            messages.append(
                {
                    "role": "tool",
                    "tool_call_id": item["id"],
                    "content": json.dumps(output, default=str),
                }
            )

        trace.append({"iteration": iteration, "llm_response": llm_response_trace, "tool_results": tool_results})
        last_content = content
    else:
        final_answer = last_content or None

    return {
        "status": status,
        "final_answer": final_answer,
        "iterations": len(trace),
        "max_iterations": iterations,
        "trace": trace,
    }


async def _execute_get_stock_news(arguments: dict) -> dict:
    request = StockNewsRequest.model_validate(arguments)
    return await stock_tools.get_stock_news(
        symbol=request.symbol,
        start_date=request.start_date,
        end_date=request.end_date,
        limit=request.limit,
    )


async def _execute_get_historical_stock_prices(arguments: dict) -> dict:
    request = HistoricalPricesRequest.model_validate(arguments)
    return await stock_tools.get_historical_stock_prices(
        symbol=request.symbol,
        start_date=request.start_date,
        end_date=request.end_date,
    )


async def _execute_calculate_stock_movement(arguments: dict) -> dict:
    request = StockMovementRequest.model_validate(arguments)
    return await stock_tools.calculate_stock_movement(
        symbol=request.symbol,
        start_date=request.start_date,
        end_date=request.end_date,
    )


TOOL_EXECUTORS = {
    "get_stock_news": _execute_get_stock_news,
    "get_historical_stock_prices": _execute_get_historical_stock_prices,
    "calculate_stock_movement": _execute_calculate_stock_movement,
}


async def _execute_tool_call(name: str, arguments: dict) -> tuple[dict, str | None, bool]:
    executor = TOOL_EXECUTORS.get(name)
    if executor is None:
        message = f"Unknown tool: {name}"
        return {"error": message}, message, True

    try:
        output = await executor(arguments)
        return output, None, False
    except StockToolError as exc:
        return {"error": str(exc)}, str(exc), True
    except Exception as exc:
        message = f"Tool execution failed: {exc}"
        return {"error": message}, message, True


def _parse_tool_arguments(raw_arguments) -> dict:
    if raw_arguments in (None, ""):
        return {}
    if isinstance(raw_arguments, dict):
        return raw_arguments
    if not isinstance(raw_arguments, str):
        raise InvalidToolInputError("Tool arguments must be a JSON object")

    try:
        parsed = json.loads(raw_arguments)
    except json.JSONDecodeError as exc:
        raise InvalidToolInputError("Tool arguments must be valid JSON") from exc
    if not isinstance(parsed, dict):
        raise InvalidToolInputError("Tool arguments must be a JSON object")
    return parsed


def _extract_content(message: dict) -> str:
    content = message.get("content")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "".join(
            part.get("text", "") for part in content if isinstance(part, dict)
        )
    return ""
