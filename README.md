# Stock Research Agent

A minimal stock research agent with a FastAPI backend, three custom tools, an iterative OpenAI-compatible LLM loop, and a Manifest V3 Chrome Extension workspace ("AlphaScout").

## Project structure

```text
app/
  main.py                  FastAPI app and HTTP endpoints
  config.py                Environment-based settings
  schemas.py               Pydantic request validation
  exceptions.py            Custom error types
  services/
    agent.py               Agent loop, tool registry, execution trace
    llm.py                 OpenAI-compatible chat client
    stock_tools.py         Tool implementations and movement metrics
    alpha_vantage.py       Daily OHLCV prices
    google_news.py         Company news via Google News RSS
tests/
  test_stock_tools.py      Tool and endpoint tests
  test_agent.py            Agent loop, history, trace, iteration-limit tests
extension/
  manifest.json            Chrome Extension Manifest V3
  background.js            Service worker: icon click, side panel, commands
  app.html                 Full-page AlphaScout entry
  app.css                  Shared design system and responsive styles
  app.js                   Workspace, agent run, timeline, report, tasks, settings
  sidepanel.html           Chrome Side Panel entry (reuses app.js/app.css)
requirements.txt
.env.example
```

## Requirements

- Python 3.11+
- An Alpha Vantage API key for historical prices
- An OpenAI-compatible LLM endpoint with usable quota for `/agent/run`
- Chrome/Chromium for the extension

News uses Google News RSS and does not require an API key. `FINNHUB_API_KEY` is kept in settings for compatibility but is not used by the current news provider.

## Installation

```powershell
python -m pip install --user -r requirements.txt
Copy-Item .env.example .env
```

On Git Bash:

```bash
python -m pip install --user -r requirements.txt
cp .env.example .env
```

## Configuration

Copy `.env.example` to `.env` and edit it.

### Recommended free LLM: Google AI Studio Gemini

1. Create a Gemini API key in Google AI Studio.
2. Set these values in `.env`:

```text
ALPHAVANTAGE_API_KEY=your_alpha_vantage_key

LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
LLM_API_KEY=your_gemini_api_key
LLM_MODEL=gemini-3.5-flash-lite
LLM_TEMPERATURE=0.2
LLM_TIMEOUT_SECONDS=30
AGENT_MAX_ITERATIONS=8
```

Gemini's OpenAI-compatible endpoint supports chat completions and function/tool calling, which the agent loop uses. Free-tier rate limits apply.

### Switching OpenAI-compatible providers

The backend only requires three LLM values:

- `LLM_BASE_URL`: provider base URL. The client appends `/chat/completions`.
- `LLM_API_KEY`: bearer token.
- `LLM_MODEL`: model name.

Examples:

```text
# OpenAI
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini

# Groq
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=openai/gpt-oss-120b

# OpenRouter
LLM_BASE_URL=https://openrouter.ai/api/v1
LLM_MODEL=openrouter/free
```

No code changes are needed as long as the provider implements OpenAI-style chat completions with `tools` and `tool_choice`. Verify that the selected model supports function calling before relying on `/agent/run`.

`AGENT_MAX_ITERATIONS` is capped at 8 by the agent loop.

## Run tests

```powershell
python -m pytest
```

Current result: `9 passed`.

## Start the backend

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs: `http://127.0.0.1:8000/docs`

## Endpoints

- `GET /health`
- `POST /tools/stock-news`
- `POST /tools/historical-prices`
- `POST /tools/stock-movement`
- `POST /agent/run`

Example tool call:

```powershell
curl.exe -X POST http://127.0.0.1:8000/tools/stock-movement `
  -H "Content-Type: application/json" `
  -d "{\"symbol\":\"NVDA\",\"start_date\":\"2026-11-24\",\"end_date\":\"2026-12-24\"}"
```

Example agent call:

```powershell
curl.exe -X POST http://127.0.0.1:8000/agent/run `
  -H "Content-Type: application/json" `
  -d "{\"prompt\":\"Research NVIDIA stock over the last 30 days, retrieve relevant news, calculate stock price movements and correlate important news with price changes.\"}"
```

## Chrome Extension (AlphaScout)

1. Start the backend on `http://127.0.0.1:8000`.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the `extension/` folder.
5. Click the AlphaScout toolbar icon to open the full-page workspace in a new tab.
6. Optionally open the side panel with the **Side panel** button in the workspace or the `Ctrl+Shift+Y` shortcut.
7. In **Settings**, confirm the backend URL (default `http://127.0.0.1:8000`) and choose light/dark theme.

The workspace provides a prompt composer, example prompts, recent/saved task lists, an execution timeline built from the real `/agent/run` trace, structured report insights (movement stats, recent prices, news highlights), markdown report rendering, and error/retry states. The side panel reuses the same UI in a compact layout and includes an **Open workspace** button.

## Sample execution trace

`/agent/run` returns a structured trace. Abbreviated example:

```json
{
  "status": "completed",
  "final_answer": "NVDA is down about 9.4% over the last 30 days, with mixed news sentiment.",
  "iterations": 2,
  "max_iterations": 8,
  "trace": [
    {
      "iteration": 1,
      "llm_response": {
        "finish_reason": "tool_calls",
        "content": "",
        "tool_calls": [
          {
            "id": "call_1",
            "name": "get_stock_news",
            "arguments": {"symbol": "NVDA", "limit": 1}
          }
        ]
      },
      "tool_results": [
        {
          "tool_call_id": "call_1",
          "name": "get_stock_news",
          "input": {"symbol": "NVDA", "limit": 1},
          "output": {"symbol": "NVDA", "count": 1, "news": []},
          "error": null,
          "is_error": false
        }
      ]
    },
    {
      "iteration": 2,
      "llm_response": {
        "finish_reason": "stop",
        "content": "NVDA is down about 9.4% over the last 30 days, with mixed news sentiment.",
        "tool_calls": []
      },
      "tool_results": []
    }
  ]
}
```

## Limitations

- Alpha Vantage free tier returns the latest 100 daily bars for `TIME_SERIES_DAILY`; older date ranges may be incomplete.
- Google News RSS provides real news links but returns Google News redirect URLs rather than publisher URLs.
- Each `/agent/run` request starts a fresh conversation; history is preserved across iterations within that run only.
- The agent loop is capped at 8 iterations.
- `/agent/run` requires a working OpenAI-compatible LLM endpoint with quota.
