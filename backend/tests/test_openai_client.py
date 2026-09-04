import json
from types import SimpleNamespace

import pytest

import openai_client


class FakeCompletions:
    def __init__(self, responses):
        self.responses = list(responses)
        self.calls = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        content = self.responses.pop(0)
        return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=content))])


@pytest.fixture
def fake_openai(monkeypatch):
    def _install(*responses):
        completions = FakeCompletions(responses)
        client = SimpleNamespace(chat=SimpleNamespace(completions=completions))
        monkeypatch.setattr(openai_client, "_get_client", lambda: client)
        return completions

    return _install


def test_create_flashcards_parses_valid_json(fake_openai):
    fake = fake_openai(json.dumps({"flashcards": [{"question": "Q", "answer": "A"}]}))
    result = openai_client.create_flashcards("notes")
    assert result.flashcards[0].question == "Q"
    assert fake.calls[0]["response_format"] == {"type": "json_object"}


def test_retries_once_on_non_json(fake_openai):
    fake = fake_openai("not json", json.dumps({"quiz": []}))
    result = openai_client.create_quiz("notes")
    assert result.quiz == []
    assert len(fake.calls) == 2


def test_gives_up_after_retries(fake_openai):
    fake_openai("nope", "still nope")
    with pytest.raises(ValueError, match="non-JSON"):
        openai_client.create_study_plan("notes")


def test_schema_mismatch_raises_value_error(fake_openai):
    fake_openai(json.dumps({"flashcards": [{"question": "Q"}]}))
    with pytest.raises(ValueError, match="schema"):
        openai_client.create_flashcards("notes")
