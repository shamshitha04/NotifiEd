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


def register_and_token(name, email, password, role="student"):
    r = client.post("/api/register", json={"name": name, "email": email, "password": password, "role": role})
    assert r.status_code == 200
    r = client.post("/api/token", data={"username": email, "password": password})
    assert r.status_code == 200
    return r.json()["access_token"]


def test_admin_cannot_self_demote():
    # create admin
    ta = register_and_token("Admin", "selfadmin@example.com", "pass", role="admin")
    ha = {"Authorization": f"Bearer {ta}"}
    # find own id
    users = client.get("/api/users", headers=ha).json()
    myid = next(u["id"] for u in users if u["email"] == "selfadmin@example.com")
    r = client.put(f"/api/users/{myid}", json={"role": "student"}, headers=ha)
    assert r.status_code == 400


def test_admin_can_demote_other():
    # admin and a faculty
    ta = register_and_token("Admin2", "admin2@example.com", "pass", role="admin")
    ha = {"Authorization": f"Bearer {ta}"}
    t = register_and_token("Faculty", "fac@example.com", "pass", role="faculty")
    # find faculty id
    users = client.get("/api/users", headers=ha).json()
    fid = next(u["id"] for u in users if u["email"] == "fac@example.com")
    r = client.put(f"/api/users/{fid}", json={"role": "student"}, headers=ha)
    assert r.status_code == 200
    assert r.json()["role"] == "student"
