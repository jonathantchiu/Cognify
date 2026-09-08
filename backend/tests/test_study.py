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


@pytest.mark.parametrize(
    "path,key", [("flashcards", "flashcards"), ("quiz", "quiz"), ("study-plan", "plan")]
)
def test_history_newest_first(client, note, ai, path, key):
    nid = note["id"]
    client.post(f"/api/notes/{nid}/{path}")
    client.post(f"/api/notes/{nid}/{path}")
    history = client.get(f"/api/notes/{nid}/{path}/history").json()
    assert len(history) == 2
    assert history[0]["id"] > history[1]["id"]
    assert history[0]["note_id"] == nid
    assert history[0]["group_id"] is None
    assert key in history[0]


def test_group_study_generation_and_history(client, ai):
    ids = [
        client.post("/api/notes", json={"title": f"N{i}", "content": f"body {i}"}).json()["id"]
        for i in range(2)
    ]
    gid = client.post("/api/groups", json={"name": "G", "note_ids": ids}).json()["id"]

    assert client.get(f"/api/groups/{gid}/quiz/latest").status_code == 404
    assert client.post(f"/api/groups/{gid}/quiz").json() == QUIZ
    assert client.get(f"/api/groups/{gid}/quiz/latest").json() == QUIZ

    history = client.get(f"/api/groups/{gid}/quiz/history").json()
    assert len(history) == 1
    assert history[0]["group_id"] == gid
    assert history[0]["note_id"] is None
    # Group material is not visible from the member notes.
    assert client.get(f"/api/notes/{ids[0]}/quiz/history").json() == []
