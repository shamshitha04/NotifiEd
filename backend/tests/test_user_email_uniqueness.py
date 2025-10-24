import os
from fastapi.testclient import TestClient
from app.main import app
from app.db import engine
from app.models import SQLModel

client = TestClient(app)


def setup_module(module):
    # remove existing DB so tests run against a clean database
    dbfile = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'notified.db'))
    try:
        if os.path.exists(dbfile):
            os.remove(dbfile)
    except Exception:
        pass
    SQLModel.metadata.create_all(engine)


def teardown_module(module):
    # cleanup uploads
    up = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads'))
    if os.path.exists(up):
        for f in os.listdir(up):
            try:
                os.remove(os.path.join(up, f))
            except Exception:
                pass


def test_register_duplicate_email():
    r = client.post("/api/register", json={"name": "Dup", "email": "dup@example.com", "password": "pass", "role": "student"})
    assert r.status_code == 200
    r = client.post("/api/register", json={"name": "Dup2", "email": "dup@example.com", "password": "pass", "role": "student"})
    assert r.status_code == 400


def test_update_duplicate_email():
    # create two users
    r1 = client.post("/api/register", json={"name": "A", "email": "a@example.com", "password": "pass", "role": "student"})
    assert r1.status_code == 200
    r2 = client.post("/api/register", json={"name": "B", "email": "b@example.com", "password": "pass", "role": "student"})
    assert r2.status_code == 200

    # admin token
    ta = client.post("/api/register", json={"name": "Admin", "email": "admin2@example.com", "password": "pass", "role": "admin"})
    assert ta.status_code == 200
    r = client.post("/api/token", data={"username": "admin2@example.com", "password": "pass"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # attempt to update user A's email to B's email
    users = client.get("/api/users", headers=headers).json()
    uid_a = next(u["id"] for u in users if u["email"] == "a@example.com")
    r = client.put(f"/api/users/{uid_a}", json={"email": "b@example.com"}, headers=headers)
    assert r.status_code == 400
