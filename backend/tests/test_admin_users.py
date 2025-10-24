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
    # cleanup uploads (and ensure a clean DB file if used)
    up = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads'))
    if os.path.exists(up):
        for f in os.listdir(up):
            try:
                os.remove(os.path.join(up, f))
            except Exception:
                pass


def register_and_token(name, email, password, role="student"):
    r = client.post("/api/register", json={"name": name, "email": email, "password": password, "role": role})
    assert r.status_code == 200
    r = client.post("/api/token", data={"username": email, "password": password})
    assert r.status_code == 200
    return r.json()["access_token"]


def test_non_admin_cannot_list_users():
    t = register_and_token("Normal", "normal@example.com", "pass", role="student")
    headers = {"Authorization": f"Bearer {t}"}
    r = client.get("/api/users", headers=headers)
    assert r.status_code == 403


def test_admin_list_update_delete_user():
    # create two users
    t1 = register_and_token("User1", "user1@example.com", "pass", role="student")
    t2 = register_and_token("User2", "user2@example.com", "pass", role="faculty")
    # create admin
    ta = register_and_token("Admin", "admin@example.com", "pass", role="admin")
    ha = {"Authorization": f"Bearer {ta}"}

    # admin can list users
    r = client.get("/api/users", headers=ha)
    assert r.status_code == 200
    users = r.json()
    assert any(u["email"] == "user1@example.com" for u in users)
    assert any(u["email"] == "user2@example.com" for u in users)

    # admin can update user role
    # find user2 id
    uid = next(u["id"] for u in users if u["email"] == "user2@example.com")
    r = client.put(f"/api/users/{uid}", json={"role": "admin"}, headers=ha)
    assert r.status_code == 200
    assert r.json()["role"] == "admin"

    # admin can delete user
    r = client.delete(f"/api/users/{uid}", headers=ha)
    assert r.status_code == 200
    # ensure user gone
    r = client.get("/api/users", headers=ha)
    assert all(u["id"] != uid for u in r.json())
