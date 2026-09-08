import pytest


@pytest.fixture
def two_notes(client):
    ids = []
    for i in range(2):
        res = client.post("/api/notes", json={"title": f"N{i}", "content": f"body {i}"})
        ids.append(res.json()["id"])
    return ids


def test_create_group_requires_two_notes(client, two_notes):
    res = client.post("/api/groups", json={"name": "Bio", "note_ids": two_notes[:1]})
    assert res.status_code == 422


def test_create_group_rejects_unknown_note(client, two_notes):
    res = client.post("/api/groups", json={"name": "Bio", "note_ids": [two_notes[0], 999]})
    assert res.status_code == 404


def test_group_lifecycle(client, two_notes):
    res = client.post("/api/groups", json={"name": "Bio", "note_ids": two_notes})
    assert res.status_code == 201
    gid = res.json()["id"]
    assert sorted(n["id"] for n in res.json()["notes"]) == sorted(two_notes)

    assert [g["id"] for g in client.get("/api/groups").json()] == [gid]
    assert client.get(f"/api/groups/{gid}").json()["name"] == "Bio"

    assert client.delete(f"/api/groups/{gid}").status_code == 204
    assert client.get(f"/api/groups/{gid}").status_code == 404
    # Notes survive ungrouping.
    assert len(client.get("/api/notes").json()) == 2


def test_patch_group_rename_and_membership(client, two_notes):
    gid = client.post("/api/groups", json={"name": "Bio", "note_ids": two_notes}).json()["id"]
    third = client.post("/api/notes", json={"title": "N2", "content": "b"}).json()["id"]

    res = client.patch(f"/api/groups/{gid}", json={"name": "Biology"})
    assert res.status_code == 200
    assert res.json()["name"] == "Biology"
    assert len(res.json()["notes"]) == 2

    res = client.patch(f"/api/groups/{gid}", json={"note_ids": [two_notes[0], third]})
    assert sorted(n["id"] for n in res.json()["notes"]) == sorted([two_notes[0], third])
    assert res.json()["name"] == "Biology"

    assert client.patch(f"/api/groups/{gid}", json={"note_ids": [third]}).status_code == 422
    assert client.patch(f"/api/groups/{gid}", json={"note_ids": [third, 999]}).status_code == 404
