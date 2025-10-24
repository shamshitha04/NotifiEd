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


def test_student_cannot_upload():
    token = register_and_token("Stu1", "stu1@example.com", "pass", role="student")
    headers = {"Authorization": f"Bearer {token}"}
    files = {"upload": ("test.pdf", b"PDF-DATA", "application/pdf")}
    data = {"title": "BadUpload", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=headers, files=files, data=data)
    assert r.status_code == 403


def test_wrong_mime_rejected():
    token = register_and_token("Prof3", "prof3@example.com", "pass", role="faculty")
    headers = {"Authorization": f"Bearer {token}"}
    # send image/png which is not allowed
    files = {"upload": ("test.png", b"PNG-DATA", "image/png")}
    data = {"title": "BadMime", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=headers, files=files, data=data)
    assert r.status_code == 400


def test_too_large_rejected():
    token = register_and_token("Prof4", "prof4@example.com", "pass", role="faculty")
    headers = {"Authorization": f"Bearer {token}"}
    # create a large payload > 5MB
    large = b"0" * (6 * 1024 * 1024)
    files = {"upload": ("big.pdf", large, "application/pdf")}
    data = {"title": "TooLarge", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=headers, files=files, data=data)
    assert r.status_code == 400
