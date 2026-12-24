import xml.etree.ElementTree as ET
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime

import httpx

from app.exceptions import ExternalAPIError


class GoogleNewsService:
    BASE_URL = "https://news.google.com/rss/search"

    def __init__(self, timeout_seconds: float = 10.0):
        self.timeout_seconds = timeout_seconds
        self.user_agent = "Mozilla/5.0"

    async def get_company_news(
        self,
        symbol: str,
        start_date: date,
        end_date: date,
        limit: int = 10,
    ) -> list[dict]:
        params = {
            "q": f"{symbol} stock",
            "hl": "en-US",
            "gl": "US",
            "ceid": "US:en",
        }

        try:
            async with httpx.AsyncClient(
                timeout=self.timeout_seconds,
                headers={"User-Agent": self.user_agent},
            ) as client:
                response = await client.get(self.BASE_URL, params=params)
                response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            raise ExternalAPIError(
                f"Google News RSS returned HTTP {exc.response.status_code}"
            ) from exc
        except httpx.RequestError as exc:
            raise ExternalAPIError("Failed to connect to Google News RSS") from exc

        try:
            root = ET.fromstring(response.text)
        except ET.ParseError as exc:
            raise ExternalAPIError("Google News RSS returned invalid XML") from exc

        news = []
        seen_links = set()
        for item in root.findall("./channel/item"):
            if len(news) >= limit:
                break

            published_at, published_date = self._parse_pub_date(item.findtext("pubDate"))
            if published_date is not None:
                if published_date < start_date:
                    break
                if published_date > end_date:
                    continue

            title = (item.findtext("title") or "").strip()
            link = (item.findtext("link") or "").strip()
            if not title or not link or link in seen_links:
                continue
            seen_links.add(link)

            source_element = item.find("source")
            source = (
                source_element.text.strip()
                if source_element is not None and source_element.text
                else None
            )

            news.append(
                {
                    "headline": title,
                    "summary": None,
                    "url": link,
                    "source": source,
                    "category": "news",
                    "published_at": published_at,
                    "related": [symbol.upper()],
                }
            )
        return news

    @staticmethod
    def _parse_pub_date(value):
        if not value:
            return None, None
        try:
            parsed = parsedate_to_datetime(value)
        except (TypeError, ValueError):
            return None, None
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.isoformat(), parsed.astimezone(timezone.utc).date()
