import os
from fastapi.testclient import TestClient
from app.main import app
from app.db import engine
from app.models import SQLModel

client = TestClient(app)


def setup_module(module):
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


def register_and_token(name, email, password, role="student"):
    r = client.post("/api/register", json={"name": name, "email": email, "password": password, "role": role})
    assert r.status_code == 200
    r = client.post("/api/token", data={"username": email, "password": password})
    assert r.status_code == 200
    return r.json()["access_token"]


def test_faculty_cannot_delete_others_syllabus():
    # faculty A uploads
    t1 = register_and_token("ProfA", "profa@example.com", "pass", role="faculty")
    headers1 = {"Authorization": f"Bearer {t1}"}
    files = {"upload": ("test.pdf", b"PDF-DATA", "application/pdf")}
    data = {"title": "OwnerSyllabus", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=headers1, files=files, data=data)
    assert r.status_code == 200
    sid = r.json()["id"]

    # faculty B attempts delete
    t2 = register_and_token("ProfB", "profb@example.com", "pass", role="faculty")
    headers2 = {"Authorization": f"Bearer {t2}"}
    r = client.delete(f"/api/syllabi/{sid}", headers=headers2)
    assert r.status_code == 403


def test_admin_can_delete_any_syllabus():
    # create a syllabus by faculty
    tf = register_and_token("ProfC", "profc@example.com", "pass", role="faculty")
    hf = {"Authorization": f"Bearer {tf}"}
    files = {"upload": ("test.pdf", b"PDF-DATA", "application/pdf")}
    data = {"title": "ToBeDeleted", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=hf, files=files, data=data)
    assert r.status_code == 200
    sid = r.json()["id"]

    # admin token
    ta = register_and_token("Admin", "admin@example.com", "pass", role="admin")
    ha = {"Authorization": f"Bearer {ta}"}
    r = client.delete(f"/api/syllabi/{sid}", headers=ha)
    assert r.status_code == 200
    # ensure file removed (if local)
    file_url = r = client.get(f"/api/syllabi/{sid}", headers=ha)
    assert file_url.status_code == 404
