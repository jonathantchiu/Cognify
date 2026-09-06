def test_health(client):
    assert client.get("/api/health").json() == {"ok": True}


def test_create_and_list_notes(client):
    res = client.post("/api/notes", json={"title": "A", "content": "alpha"})
    assert res.status_code == 201
    body = res.json()
    assert body["title"] == "A"
    assert body["id"] > 0

    listed = client.get("/api/notes").json()
    assert [n["id"] for n in listed] == [body["id"]]


def test_create_note_validates_input(client):
    assert client.post("/api/notes", json={"title": "", "content": "x"}).status_code == 422
    assert client.post("/api/notes", json={"title": "x"}).status_code == 422


def test_get_update_delete_note(client, note):
    nid = note["id"]
    assert client.get(f"/api/notes/{nid}").json()["title"] == "Mitosis"

    res = client.put(f"/api/notes/{nid}", json={"title": "Meiosis", "content": "Halves."})
    assert res.status_code == 200
    assert res.json()["title"] == "Meiosis"

    assert client.delete(f"/api/notes/{nid}").status_code == 204
    assert client.get(f"/api/notes/{nid}").status_code == 404


def test_update_bumps_updated_at(client, note):
    assert note["updated_at"] is not None
    res = client.put(f"/api/notes/{note['id']}", json={"title": "New", "content": "c"})
    assert res.json()["updated_at"] >= note["updated_at"]
