import os
from fastapi.testclient import TestClient
from app.main import app
from app.db import engine
from app.models import SQLModel

client = TestClient(app)


def setup_module(module):
    SQLModel.metadata.create_all(engine)


def teardown_module(module):
    # remove uploads directory
    up = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads'))
    if os.path.exists(up):
        for f in os.listdir(up):
            try:
                os.remove(os.path.join(up, f))
            except Exception:
                pass


def test_upload_and_delete_file():
    # register faculty and get token
    r = client.post("/api/register", json={"name": "Prof2", "email": "prof2@example.com", "password": "pass", "role": "faculty"})
    assert r.status_code == 200
    r = client.post("/api/token", data={"username": "prof2@example.com", "password": "pass"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    files = {"upload": ("test.pdf", b"PDF-DATA", "application/pdf")}
    data = {"title": "ToDelete", "description": "desc"}
    r = client.post("/api/syllabi/upload", headers=headers, files=files, data=data)
    assert r.status_code == 200
    s = r.json()
    file_url = s.get("file_url")
    assert file_url
    fname = file_url.split('/uploads/')[-1]
    upload_path = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads', fname))
    assert os.path.exists(upload_path)

    # delete
    sid = s['id']
    r = client.delete(f"/api/syllabi/{sid}", headers=headers)
    assert r.status_code == 200
    assert not os.path.exists(upload_path)
