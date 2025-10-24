import os
from fastapi.testclient import TestClient
from app.main import app
from app.db import engine
from app.models import SQLModel

client = TestClient(app)


def setup_module(module):
    dbfile = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'notified.db'))
    try:
        if os.path.exists(dbfile):
            os.remove(dbfile)
    except Exception:
        pass
    SQLModel.metadata.create_all(engine)


def teardown_module(module):
    up = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads'))
    if os.path.exists(up):
        for f in os.listdir(up):
            try:
                os.remove(os.path.join(up, f))
            except Exception:
                pass


def test_register_case_insensitive():
    r = client.post("/api/register", json={"name": "Case1", "email": "Case@Example.Com ", "password": "pass", "role": "student"})
    assert r.status_code == 200
    r = client.post("/api/register", json={"name": "Case2", "email": "case@example.com", "password": "pass", "role": "student"})
    assert r.status_code == 400


def test_update_case_insensitive():
    r1 = client.post("/api/register", json={"name": "X", "email": "x@example.com", "password": "pass", "role": "student"})
    assert r1.status_code == 200
    r2 = client.post("/api/register", json={"name": "Y", "email": "y@example.com", "password": "pass", "role": "student"})
    assert r2.status_code == 200

    # admin
    ta = client.post("/api/register", json={"name": "Admin", "email": "admin3@example.com", "password": "pass", "role": "admin"})
    assert ta.status_code == 200
    r = client.post("/api/token", data={"username": "admin3@example.com", "password": "pass"})
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    users = client.get("/api/users", headers=headers).json()
    uid_x = next(u["id"] for u in users if u["email"] == "x@example.com")
    # attempt to change X's email to Y's email but with different case/spacing
    r = client.put(f"/api/users/{uid_x}", json={"email": " Y@Example.com "}, headers=headers)
    assert r.status_code == 400
