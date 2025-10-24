from fastapi.testclient import TestClient
from app.main import app
import os
from app.models import SQLModel
from app.db import engine

# ensure clean DB
dbfile = os.path.normpath(os.path.join(os.path.dirname(__file__), 'notified.db'))
if os.path.exists(dbfile):
    os.remove(dbfile)
SQLModel.metadata.create_all(engine)

client = TestClient(app)

resp = client.post('/api/register', json={"name": "ProfC", "email": "profc@example.com", "password": "pass", "role": "faculty"})
print('profc:', resp.status_code, resp.text)
resp2 = client.post('/api/register', json={"name": "Admin", "email": "admin@example.com", "password": "pass", "role": "admin"})
print('admin:', resp2.status_code, resp2.text)
