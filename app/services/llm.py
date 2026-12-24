import httpx

from app.exceptions import LLMError


class LLMClient:
    def __init__(
        self,
        base_url: str,
        api_key: str | None,
        model: str,
        timeout_seconds: float = 30.0,
        temperature: float = 0.2,
        max_tokens: int | None = None,
    ):
        self.base_url = base_url.rstrip("/")
        self.api_key = api_key
        self.model = model
        self.timeout_seconds = timeout_seconds
        self.temperature = temperature
        self.max_tokens = max_tokens

    async def chat_completion(self, messages: list[dict], tools: list[dict] | None = None) -> dict:
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": self.temperature,
        }
        if self.max_tokens is not None:
            payload["max_tokens"] = self.max_tokens
        if tools:
            payload["tools"] = tools
            payload["tool_choice"] = "auto"

        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        try:
            async with httpx.AsyncClient(timeout=self.timeout_seconds) as client:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    json=payload,
                    headers=headers,
                )
                response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            raise LLMError(f"LLM API returned HTTP {exc.response.status_code}") from exc
        except httpx.RequestError as exc:
            raise LLMError("Failed to connect to LLM API") from exc

        try:
            data = response.json()
        except ValueError as exc:
            raise LLMError("LLM API returned invalid JSON") from exc

        if not isinstance(data, dict):
            raise LLMError("Unexpected LLM API response")
        if data.get("error"):
            raise LLMError(f"LLM API error: {data['error']}")
        return data
