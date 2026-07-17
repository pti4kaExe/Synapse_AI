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
        api_key = os.getenv("DEEPSEEK_API_KEY") or os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise OpenAIClientError("DEEPSEEK_API_KEY is not configured")

        self.model = os.getenv("DEEPSEEK_MODEL") or os.getenv("OPENAI_MODEL", "deepseek-v4-flash")
        self.base_url = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
        self.thinking = os.getenv("DEEPSEEK_THINKING", "disabled").lower()
        if self.thinking not in {"enabled", "disabled"}:
            self.thinking = "disabled"
        self.client = AsyncOpenAI(api_key=api_key, base_url=self.base_url)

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

    async def generate_chat_response(
        self,
        *,
        message: str,
        user_profile: Dict[str, Any],
        analysis_context: Optional[Dict[str, Any]],
        chat_history: List[Dict[str, str]],
    ) -> str:
        context_payload = {
            "userProfile": user_profile,
            "latestAnalysis": analysis_context or {},
        }
        safe_history = [
            {
                "role": item.get("role") if item.get("role") in {"user", "assistant"} else "user",
                "content": str(item.get("content", ""))[:1500],
            }
            for item in chat_history[-10:]
            if item.get("content")
        ]

        messages = [
            {
                "role": "system",
                "content": (
                    "You are Synapse AI, a careful Russian-speaking fitness and wellness assistant. "
                    "Use the user's profile and latest analysis context when it is relevant. "
                    "Answer naturally and practically in Russian. "
                    "Do not diagnose diseases or prescribe treatment. "
                    "If the question may be medical, recommend consulting a clinician. "
                    "Keep answers concise: 3-6 short paragraphs or a compact list."
                ),
            },
            {
                "role": "system",
                "content": f"User health context JSON: {_compact_json(context_payload)}",
            },
            *safe_history,
            {"role": "user", "content": message},
        ]

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.35,
                max_tokens=1200,
                extra_body={"thinking": {"type": self.thinking}},
            )
        except OpenAIError as exc:
            raise OpenAIClientError(f"DeepSeek API request failed: {exc}") from exc

        content = response.choices[0].message.content
        if not content:
            raise OpenAIClientError("DeepSeek API returned an empty response")
        return content.strip()

    async def generate_nutrition_plan(
        self,
        *,
        user_profile: Dict[str, Any],
        latest_analysis: Optional[Dict[str, Any]],
        local_plan: Dict[str, Any],
    ) -> Dict[str, Any]:
        schema = {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "calorieTarget": {"type": "integer", "minimum": 1200, "maximum": 4000},
                "macros": {
                    "type": "object",
                    "additionalProperties": False,
                    "properties": {
                        "protein": {"type": "integer", "minimum": 40, "maximum": 260},
                        "fat": {"type": "integer", "minimum": 25, "maximum": 160},
                        "carbs": {"type": "integer", "minimum": 60, "maximum": 520},
                    },
                    "required": ["protein", "fat", "carbs"],
                },
                "waterTarget": {"type": "number", "minimum": 1.2, "maximum": 4.5},
                "meals": {
                    "type": "array",
                    "minItems": 4,
                    "maxItems": 4,
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "properties": {
                            "time": {"type": "string"},
                            "title": {"type": "string"},
                            "description": {"type": "string"},
                            "calories": {"type": "integer", "minimum": 100, "maximum": 1400},
                            "protein": {"type": "integer", "minimum": 5, "maximum": 90},
                            "tag": {"type": "string"},
                        },
                        "required": ["time", "title", "description", "calories", "protein", "tag"],
                    },
                },
                "advice": {"type": "string"},
                "disclaimer": {"type": "string"},
            },
            "required": ["calorieTarget", "macros", "waterTarget", "meals", "advice", "disclaimer"],
        }

        payload = {
            "userProfile": user_profile,
            "latestAnalysis": latest_analysis or {},
            "localPlan": local_plan,
        }

        return await self._request_json(
            name="daily_nutrition_plan",
            schema=schema,
            system=(
                "You are Synapse AI, a careful Russian-speaking nutrition planning assistant. "
                "Return only JSON that matches the schema. "
                "Create a practical daily meal plan from ordinary foods. "
                "Avoid medical treatment claims, extreme diets, and unsafe calorie restriction. "
                "Keep all user-facing text in Russian."
            ),
            user=(
                "Create a personalized daily nutrition plan. Use the local plan as a safe baseline, "
                "then adapt it to the user's goal and latest health analysis if useful. "
                "Use four meals: breakfast, lunch, snack, dinner.\n"
                f"DATA:{_compact_json(payload)}"
            ),
        )

    async def analyze_workout_link(
        self,
        *,
        url: str,
        page_title: str,
        page_description: str,
        user_profile: Dict[str, Any],
        note: str,
    ) -> Dict[str, Any]:
        schema = {
            "type": "object",
            "additionalProperties": False,
            "properties": {
                "title": {"type": "string"},
                "description": {"type": "string"},
                "durationMinutes": {"type": "integer", "minimum": 5, "maximum": 180},
                "difficulty": {"type": "string", "enum": ["light", "medium", "hard"]},
                "estimatedCalories": {"type": "integer", "minimum": 20, "maximum": 1800},
                "calorieRange": {"type": "string"},
                "exercises": {"type": "array", "items": {"type": "string"}, "minItems": 1, "maxItems": 15},
                "warning": {"type": "string"},
            },
            "required": ["title", "description", "durationMinutes", "difficulty", "estimatedCalories", "calorieRange", "exercises", "warning"],
        }
        payload = {
            "url": url,
            "pageTitle": page_title,
            "pageDescription": page_description,
            "userProfile": user_profile,
            "userNote": note,
        }
        return await self._request_json(
            name="linked_workout_analysis",
            schema=schema,
            system=(
                "You are a careful Russian-speaking fitness assistant. Estimate a linked workout from page metadata and user profile. "
                "Calories must be a conservative approximate estimate based on duration, intensity, and body weight. "
                "Never claim that you watched the video. If metadata is incomplete, infer a generic safe workout and say so in warning. "
                "Keep all user-facing text in Russian."
            ),
            user=f"Create a structured workout card that can be saved in an app. DATA:{_compact_json(payload)}",
        )

    async def _request_json(self, *, name: str, schema: Dict[str, Any], system: str, user: str) -> Dict[str, Any]:
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            f"{system} Return valid JSON only. JSON schema name: {name}. "
                            f"JSON schema: {_compact_json(schema)}"
                        ),
                    },
                    {"role": "user", "content": user},
                ],
                response_format={
                    "type": "json_object",
                },
                temperature=0.2,
                max_tokens=4096,
                extra_body={"thinking": {"type": self.thinking}},
            )
        except OpenAIError as exc:
            raise OpenAIClientError(f"DeepSeek API request failed: {exc}") from exc

        content: Optional[str] = response.choices[0].message.content
        if not content:
            raise OpenAIClientError("DeepSeek API returned an empty response")

        try:
            return json.loads(content)
        except json.JSONDecodeError as exc:
            raise OpenAIClientError("DeepSeek API returned invalid JSON") from exc
