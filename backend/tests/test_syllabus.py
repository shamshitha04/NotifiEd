import pytest
import os
from fastapi.testclient import TestClient
from app.main import app
from app.db import engine
from app.models import SQLModel

client = TestClient(app)


@pytest.fixture(scope="module", autouse=True)
def setup_db():
    dbfile = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'notified.db'))
    try:
        if os.path.exists(dbfile):
            os.remove(dbfile)
    except Exception:
        pass
    SQLModel.metadata.create_all(engine)
    yield
    # teardown omitted for simplicity


def register_and_get_token(name, email, password, role):
    r = client.post("/api/register", json={"name": name, "email": email, "password": password, "role": role})
    assert r.status_code == 200
    r = client.post("/api/token", data={"username": email, "password": password})
    assert r.status_code == 200
    return r.json()["access_token"]


def test_faculty_create_and_student_view():
    token = register_and_get_token("Prof", "prof@example.com", "pass", "faculty")
    headers = {"Authorization": f"Bearer {token}"}

    # faculty creates syllabus using multipart file upload
    files = {"upload": ("test.pdf", b"PDF-DATA", "application/pdf")}
    data = {"title": "Test Syllabus", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=headers, files=files, data=data)
    assert r.status_code == 200
    data = r.json()
    # ensure an id was returned
    assert "id" in data or data.get("id") is not None

    # register student
    stoken = register_and_get_token("Stu", "stu@example.com", "pass", "student")
    sheaders = {"Authorization": f"Bearer {stoken}"}

    # student views list
    r = client.get("/api/syllabi", headers=sheaders)
    assert r.status_code == 200
    assert any(s["title"] == "Test Syllabus" for s in r.json())
