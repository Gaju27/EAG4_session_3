import asyncio

from fastapi.testclient import TestClient

from app.main import app
from app.services import agent, stock_tools

client = TestClient(app)


class FakeLLM:
    def __init__(self, responses):
        self.responses = list(responses)
        self.calls = []

    async def chat_completion(self, messages, tools=None):
        self.calls.append({"messages": [dict(message) for message in messages], "tools": tools})
        return self.responses.pop(0)


def _tool_call_response(call_id="call_1", name="get_stock_news", arguments='{"symbol":"AAPL","limit":1}'):
    return {
        "choices": [
            {
                "finish_reason": "tool_calls",
                "message": {
                    "role": "assistant",
                    "content": None,
                    "tool_calls": [
                        {
                            "id": call_id,
                            "type": "function",
                            "function": {"name": name, "arguments": arguments},
                        }
                    ],
                },
            }
        ]
    }


def _final_response(content="AAPL looks positive."):
    return {
        "choices": [
            {
                "finish_reason": "stop",
                "message": {"role": "assistant", "content": content},
            }
        ]
    }


def test_agent_loop_calls_llm_until_final_answer(monkeypatch):
    fake_llm = FakeLLM([_tool_call_response(), _final_response()])
    monkeypatch.setattr(agent, "get_llm_client", lambda settings: fake_llm)

    async def fake_get_stock_news(symbol, start_date=None, end_date=None, limit=10):
        return {
            "symbol": symbol,
            "start_date": start_date.isoformat() if start_date else None,
            "end_date": end_date.isoformat() if end_date else None,
            "count": 1,
            "news": [
                {
                    "headline": "Apple beats estimates",
                    "summary": "Strong earnings drove shares higher.",
                    "url": "https://example.com/news",
                    "source": "Reuters",
                    "category": "company news",
                    "published_at": "2024-01-03T00:00:00+00:00",
                    "related": ["AAPL"],
                }
            ],
        }

    monkeypatch.setattr(stock_tools, "get_stock_news", fake_get_stock_news)

    result = asyncio.run(agent.run_agent("Should I buy AAPL?"))

    assert result["status"] == "completed"
    assert result["final_answer"] == "AAPL looks positive."
    assert result["iterations"] == 2
    assert len(fake_llm.calls) == 2

    first_call = fake_llm.calls[0]
    assert [message["role"] for message in first_call["messages"]] == ["system", "user"]
    assert first_call["messages"][1]["content"] == "Should I buy AAPL?"
    assert {tool["function"]["name"] for tool in first_call["tools"]} == {
        "get_stock_news",
        "get_historical_stock_prices",
        "calculate_stock_movement",
    }

    second_call = fake_llm.calls[1]
    assert [message["role"] for message in second_call["messages"]] == [
        "system",
        "user",
        "assistant",
        "tool",
    ]
    assistant_message = second_call["messages"][2]
    assert assistant_message["tool_calls"][0]["function"]["name"] == "get_stock_news"
    assert assistant_message["tool_calls"][0]["function"]["arguments"] == '{"symbol":"AAPL","limit":1}'

    tool_message = second_call["messages"][3]
    assert tool_message["role"] == "tool"
    assert tool_message["tool_call_id"] == "call_1"
    assert "Apple beats estimates" in tool_message["content"]

    trace = result["trace"]
    assert len(trace) == 2
    assert trace[0]["llm_response"]["tool_calls"][0]["name"] == "get_stock_news"
    assert trace[0]["tool_results"][0]["input"] == {"symbol": "AAPL", "limit": 1}
    assert trace[0]["tool_results"][0]["output"]["news"][0]["headline"] == "Apple beats estimates"
    assert trace[1]["llm_response"]["content"] == "AAPL looks positive."
    assert trace[1]["tool_results"] == []


def test_agent_loop_stops_after_eight_iterations(monkeypatch):
    responses = [
        _tool_call_response(call_id=f"call_{index}") for index in range(1, 9)
    ]
    fake_llm = FakeLLM(responses)
    monkeypatch.setattr(agent, "get_llm_client", lambda settings: fake_llm)

    async def fake_get_stock_news(symbol, start_date=None, end_date=None, limit=10):
        return {"symbol": symbol, "count": 0, "news": []}

    monkeypatch.setattr(stock_tools, "get_stock_news", fake_get_stock_news)

    result = asyncio.run(agent.run_agent("Keep researching AAPL"))

    assert result["status"] == "max_iterations"
    assert result["iterations"] == 8
    assert result["max_iterations"] == 8
    assert len(fake_llm.calls) == 8
    assert len(result["trace"]) == 8


def test_agent_endpoint_returns_result(monkeypatch):
    async def fake_run_agent(prompt, max_iterations=None, history=None):
        return {
            "status": "completed",
            "final_answer": "ok",
            "iterations": 1,
            "max_iterations": 8,
            "trace": [],
        }

    monkeypatch.setattr(agent, "run_agent", fake_run_agent)

    response = client.post("/agent/run", json={"prompt": "hello"})

    assert response.status_code == 200
    assert response.json()["final_answer"] == "ok"


def test_agent_endpoint_validates_prompt():
    response = client.post("/agent/run", json={"prompt": ""})

    assert response.status_code == 422
