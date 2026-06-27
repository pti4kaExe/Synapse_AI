import json
import os
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from openai import AsyncOpenAI, OpenAIError


ENV_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
load_dotenv(ENV_FILE)


class OpenAIClientError(RuntimeError):
    pass


def _json_default(value: Any) -> Any:
    if hasattr(value, "item"):
        return value.item()
    if hasattr(value, "isoformat"):
        return value.isoformat()
    return str(value)


def _compact_json(data: Any) -> str:
    return json.dumps(data, ensure_ascii=False, default=_json_default, separators=(",", ":"))


class HealthOpenAIClient:
    def __init__(self) -> None:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise OpenAIClientError("OPENAI_API_KEY is not configured")

        self.model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
        self.client = AsyncOpenAI(api_key=api_key)

    async def generate_health_analysis(
        self,
        *,
        user_profile: Dict[str, Any],
        bmi: float,
        bmi_category: str,
        analysis: Dict[str, Any],
        anomalies: Dict[str, Any],
        local_health_score: int,
        local_recommendation: str,
        data_stats: Dict[str, Any],
        health_data_sample: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        schema = {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "healthScore": {"type": "integer", "minimum": 0, "maximum": 100},
                "recommendation": {"type": "string"},
                "message": {"type": "string"},
                "keyInsights": {"type": "array", "items": {"type": "string"}},
                "risks": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["healthScore", "recommendation", "message", "keyInsights", "risks"],
        }

        payload = {
            "userProfile": user_profile,
            "bmi": bmi,
            "bmiCategory": bmi_category,
            "metricAnalysis": analysis,
            "anomalies": anomalies,
            "localHealthScore": local_health_score,
            "localRecommendation": local_recommendation,
            "dataStats": data_stats,
            "healthDataSample": health_data_sample,
        }

        return await self._request_json(
            name="health_analysis",
            schema=schema,
            system=(
                "You are a careful health and fitness analysis assistant. "
                "Return only JSON that matches the schema. "
                "Do not diagnose diseases. Recommend consulting a clinician for medical concerns. "
                "Keep all user-facing text in Russian."
            ),
            user=(
                "Analyze the aggregated wearable CSV metrics and user profile. "
                "Preserve the numeric meaning of the provided metrics. "
                "Return a concise JSON health summary, score, and practical recommendation.\n"
                f"DATA:{_compact_json(payload)}"
            ),
        )

    async def generate_recommendations(
        self,
        *,
        goal: str,
        user_profile: Dict[str, Any],
        health_history: List[Dict[str, Any]],
        local_recommendations: List[str],
        local_weekly_plan: Dict[str, Any],
    ) -> Dict[str, Any]:
        schema = {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "goal": {"type": "string"},
                "recommendations": {"type": "array", "items": {"type": "string"}},
                "weeklyPlan": {
                    "type": "object",
                    "additionalProperties": False,
                    "properties": {
                        "monday": {"type": "string"},
                        "tuesday": {"type": "string"},
                        "wednesday": {"type": "string"},
                        "thursday": {"type": "string"},
                        "friday": {"type": "string"},
                        "saturday": {"type": "string"},
                        "sunday": {"type": "string"},
                        "recommendation": {"type": "string"},
                    },
                    "required": [
                        "monday",
                        "tuesday",
                        "wednesday",
                        "thursday",
                        "friday",
                        "saturday",
                        "sunday",
                        "recommendation",
                    ],
                },
                "message": {"type": "string"},
            },
            "required": ["goal", "recommendations", "weeklyPlan", "message"],
        }

        payload = {
            "goal": goal,
            "userProfile": user_profile,
            "healthHistory": health_history[-30:],
            "localRecommendations": local_recommendations,
            "localWeeklyPlan": local_weekly_plan,
        }

        return await self._request_json(
            name="fitness_recommendations",
            schema=schema,
            system=(
                "You are a practical fitness planning assistant. "
                "Return only JSON that matches the schema. "
                "Avoid medical diagnosis and unsafe intensity. "
                "Keep all user-facing text in Russian."
            ),
            user=(
                "Create personalized recommendations and a weekly plan from the profile, goal, "
                "history, and local baseline recommendations.\n"
                f"DATA:{_compact_json(payload)}"
            ),
        )

    async def _request_json(self, *, name: str, schema: Dict[str, Any], system: str, user: str) -> Dict[str, Any]:
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                response_format={
                    "type": "json_schema",
                    "json_schema": {
                        "name": name,
                        "strict": True,
                        "schema": schema,
                    },
                },
                temperature=0.2,
            )
        except OpenAIError as exc:
            raise OpenAIClientError(f"OpenAI API request failed: {exc}") from exc

        content: Optional[str] = response.choices[0].message.content
        if not content:
            raise OpenAIClientError("OpenAI API returned an empty response")

        try:
            return json.loads(content)
        except json.JSONDecodeError as exc:
            raise OpenAIClientError("OpenAI API returned invalid JSON") from exc
