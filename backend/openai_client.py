import json
import logging
import time

from openai import OpenAI
from pydantic import ValidationError

from config import get_settings
from schemas import FlashcardsOut, QuizOut, StudyPlanOut

logger = logging.getLogger(__name__)

# How many times to re-ask the model when it returns something that is not valid JSON.
MAX_JSON_RETRIES = 1

FLASHCARD_PROMPT = (
    "You are a flashcard generator. Given notes, respond with ONLY a JSON object "
    "in this exact format: "
    '{"flashcards": [{"question": "...", "answer": "..."}]} '
    "No markdown, no extra text, only the JSON object."
)

QUIZ_PROMPT = (
    "You are a quiz generator. Given notes, create a multiple-choice quiz. "
    "Respond with ONLY a JSON object in this exact format: "
    '{"quiz": [{"question": "...", "choices": ["choice 1", "choice 2", "choice 3", "choice 4"], '
    '"answer": "choice 1"}]} '
    "Each item must have exactly 4 choices as plain text (no A/B/C/D prefixes). "
    "The answer field must be the EXACT full text of the correct choice. "
    "No markdown, no extra text, only the JSON object."
)

STUDY_PLAN_PROMPT = (
    "You are a study planner. Given notes, create a 7-day study plan. "
    "Respond with ONLY a JSON object in this exact format: "
    '{"plan": [{"day": 1, "focus": "Topic name", "tasks": ["task 1", "task 2"]}]} '
    "Include exactly 7 days (day 1 through 7). Each day has a focus topic and 2-4 tasks. "
    "No markdown, no extra text, only the JSON object."
)


def _get_client() -> OpenAI:
    api_key = get_settings().openai_api_key
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not set in environment")
    return OpenAI(api_key=api_key)


def _call_openai(system_prompt: str, content: str) -> dict:
    """Send a prompt to OpenAI and return parsed JSON dict.

    Uses JSON mode so the model is constrained to emit a JSON object. If the
    response still fails to parse, the request is retried up to
    ``MAX_JSON_RETRIES`` times before raising ValueError.
    """
    settings = get_settings()
    client = _get_client()
    last_error: Exception | None = None

    for attempt in range(MAX_JSON_RETRIES + 1):
        started = time.perf_counter()
        response = client.chat.completions.create(
            model=settings.openai_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": content},
            ],
            temperature=settings.openai_temperature,
            response_format={"type": "json_object"},
        )
        raw = response.choices[0].message.content or ""
        usage = getattr(response, "usage", None)
        logger.info(
            "openai call model=%s attempt=%d elapsed=%.2fs prompt_tokens=%s completion_tokens=%s",
            settings.openai_model,
            attempt + 1,
            time.perf_counter() - started,
            getattr(usage, "prompt_tokens", None),
            getattr(usage, "completion_tokens", None),
        )
        try:
            return json.loads(raw)
        except json.JSONDecodeError as e:
            last_error = e
            logger.warning(
                "OpenAI returned non-JSON output (attempt %d/%d): %s",
                attempt + 1, MAX_JSON_RETRIES + 1, raw[:200],
            )

    raise ValueError(f"AI returned non-JSON output: {last_error}")


def create_flashcards(content: str) -> FlashcardsOut:
    data = _call_openai(FLASHCARD_PROMPT, content)
    try:
        return FlashcardsOut.model_validate(data)
    except ValidationError as e:
        raise ValueError(f"AI JSON did not match expected schema: {e}") from e


def create_quiz(content: str) -> QuizOut:
    data = _call_openai(QUIZ_PROMPT, content)
    try:
        return QuizOut.model_validate(data)
    except ValidationError as e:
        raise ValueError(f"AI JSON did not match expected schema: {e}") from e


def create_study_plan(content: str) -> StudyPlanOut:
    data = _call_openai(STUDY_PLAN_PROMPT, content)
    try:
        return StudyPlanOut.model_validate(data)
    except ValidationError as e:
        raise ValueError(f"AI JSON did not match expected schema: {e}") from e
