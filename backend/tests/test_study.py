import json

import pytest

import openai_client

FLASHCARDS = {"flashcards": [{"question": "What divides?", "answer": "Cells"}]}
QUIZ = {"quiz": [{"question": "Q", "choices": ["a", "b", "c", "d"], "answer": "a"}]}
PLAN = {"plan": [{"day": 1, "focus": "Cells", "tasks": ["read"]}]}


@pytest.fixture
def ai(monkeypatch):
    """Route every OpenAI call to a canned JSON response chosen by prompt."""

    def fake_call(system_prompt, content):
        if "flashcard" in system_prompt:
            return json.loads(json.dumps(FLASHCARDS))
        if "quiz" in system_prompt:
            return json.loads(json.dumps(QUIZ))
        return json.loads(json.dumps(PLAN))

    monkeypatch.setattr(openai_client, "_call_openai", fake_call)


@pytest.mark.parametrize(
    "path,expected",
    [("flashcards", FLASHCARDS), ("quiz", QUIZ), ("study-plan", PLAN)],
)
def test_generate_and_latest_for_note(client, note, ai, path, expected):
    nid = note["id"]
    assert client.get(f"/api/notes/{nid}/{path}/latest").status_code == 404

    res = client.post(f"/api/notes/{nid}/{path}")
    assert res.status_code == 200
    assert res.json() == expected

    assert client.get(f"/api/notes/{nid}/{path}/latest").json() == expected


def test_generate_for_unknown_note(client, ai):
    assert client.post("/api/notes/999/flashcards").status_code == 404


def test_ai_failure_is_502(client, note, monkeypatch):
    def boom(_system_prompt, _content):
        raise ValueError("bad json")

    monkeypatch.setattr(openai_client, "_call_openai", boom)
    res = client.post(f"/api/notes/{note['id']}/flashcards")
    assert res.status_code == 502
    assert "AI output invalid" in res.json()["detail"]


def test_flashcard_history_newest_first(client, note, ai):
    nid = note["id"]
    client.post(f"/api/notes/{nid}/flashcards")
    client.post(f"/api/notes/{nid}/flashcards")
    history = client.get(f"/api/notes/{nid}/flashcards/history").json()
    assert len(history) == 2
    assert history[0]["id"] > history[1]["id"]
    assert history[0]["note_id"] == nid
