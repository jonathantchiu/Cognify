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


def test_list_notes_search_and_pagination(client):
    for title, content in [("Cells", "mitosis"), ("Atoms", "protons"), ("Mito", "power")]:
        client.post("/api/notes", json={"title": title, "content": content})

    titles = [n["title"] for n in client.get("/api/notes", params={"q": "mito"}).json()]
    assert sorted(titles) == ["Cells", "Mito"]

    assert client.get("/api/notes", params={"q": "PROTON"}).json()[0]["title"] == "Atoms"
    assert client.get("/api/notes", params={"q": "zzz"}).json() == []

    page = client.get("/api/notes", params={"limit": 2}).json()
    assert len(page) == 2
    rest = client.get("/api/notes", params={"limit": 2, "offset": 2}).json()
    assert len(rest) == 1
    assert client.get("/api/notes", params={"limit": 0}).status_code == 422


def test_note_fields_are_trimmed_and_bounded(client):
    res = client.post("/api/notes", json={"title": "  Padded  ", "content": "\n body \n"})
    assert res.json() == {**res.json(), "title": "Padded", "content": "body"}

    assert client.post("/api/notes", json={"title": "   ", "content": "x"}).status_code == 422
    too_long = "x" * 50_001
    assert client.post("/api/notes", json={"title": "t", "content": too_long}).status_code == 422
