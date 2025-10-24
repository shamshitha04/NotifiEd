import sys
from pathlib import Path

# Ensure the backend package root is on sys.path so 'app' can be imported
ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import pytest
import os
from app.models import SQLModel
from app.db import engine


@pytest.fixture(scope="function", autouse=True)
def setup_database_and_uploads():
    # drop and recreate all tables to ensure a clean database while keeping the SQLite
    # connection/engine stable (avoid deleting the file while connections may be open)
    try:
        SQLModel.metadata.drop_all(engine)
    except Exception:
        pass
    # cleanup uploads directory
    up = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', 'uploads'))
    if os.path.exists(up):
        for f in os.listdir(up):
            try:
                os.remove(os.path.join(up, f))
            except Exception:
                pass
    # create tables
    SQLModel.metadata.create_all(engine)
    yield
