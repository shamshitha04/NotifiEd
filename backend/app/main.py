from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session, select
from .models import User, Syllabus, Notification, Holiday, SQLModel
from .schemas import (
    UserCreate,
    UserRead,
    UserUpdate,
    SyllabusCreate,
    SyllabusRead,
    SyllabusUpdate,
    NotificationCreate,
    NotificationRead,
    HolidayCreate,
    HolidayRead,
)
from .db import engine, get_session
from .auth import create_access_token, get_password_hash, verify_password, get_current_user, require_role
from typing import List
from fastapi import WebSocket, WebSocketDisconnect
from .ws import manager
from datetime import datetime, timezone
from contextlib import asynccontextmanager
from fastapi.staticfiles import StaticFiles
from .storage import storage
from sqlalchemy.exc import IntegrityError
from fastapi.responses import JSONResponse
import logging
import os
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="NotifiEd Backend")

# CORS: allow Vite/frontend origins in dev; configurable via VITE_ALLOWED_ORIGINS env var
allowed = os.environ.get("VITE_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins = [o.strip() for o in allowed.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# serve uploaded files when using local storage
app.mount("/uploads", StaticFiles(directory="./uploads"), name="uploads")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # create tables at startup
    SQLModel.metadata.create_all(engine)
    # Optionally run alembic migrations in dev if AUTO_MIGRATE is set
    if os.environ.get("AUTO_MIGRATE"):
        try:
            # import here so alembic is optional unless AUTO_MIGRATE is enabled
            from alembic import command
            from alembic.config import Config
            alembic_cfg = Config(os.path.join(os.path.dirname(__file__), '..', 'alembic.ini'))
            # run upgrade head
            command.upgrade(alembic_cfg, 'head')
            logging.getLogger('app.main').info('AUTO_MIGRATE: alembic upgrade head executed')
        except Exception as e:
            logging.getLogger('app.main').exception(f'AUTO_MIGRATE failed: {e}')
            # fail fast in dev so migration problems are visible immediately
            raise
    yield


app.router.lifespan_context = lifespan


@app.exception_handler(IntegrityError)
def integrity_error_handler(request, exc: IntegrityError):
    # Map DB integrity errors (like unique constraint violation) to a 400 response
    # Try to detect common unique-constraint messages for user.email
    msg = str(exc.orig) if getattr(exc, 'orig', None) is not None else str(exc)
    logging.getLogger("app.main").warning(f"IntegrityError intercepted: {msg}")
    # Postgres (psycopg2) reports 'duplicate key value violates unique constraint "ux_user_email_ci"' or similar
    if 'unique' in msg.lower() or 'duplicate' in msg.lower():
        if 'email' in msg.lower() or 'ux_user_email' in msg.lower() or 'ux_user_email_ci' in msg.lower():
            return JSONResponse(status_code=400, content={"detail": "Email already registered"})
        # generic unique violation
        return JSONResponse(status_code=400, content={"detail": "Unique constraint violation"})
    # fallback
    return JSONResponse(status_code=400, content={"detail": "Database integrity error"})

@app.post("/api/register", response_model=UserRead)
def register_user(user: UserCreate, session: Session = Depends(get_session)):
    # hash the password before storing
    # normalize email and check uniqueness (case-insensitive)
    normalized_email = user.email.strip().lower()
    logging.getLogger("app.main").debug(f"register_user called for normalized_email={normalized_email}")
    # check email uniqueness
    existing = session.exec(select(User).where(User.email == normalized_email)).first()
    logging.getLogger("app.main").debug(f"existing user lookup result: {existing}")
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    db_user = User(name=user.name, email=normalized_email, password=get_password_hash(user.password), role=user.role)
    session.add(db_user)
    try:
        session.commit()
        session.refresh(db_user)
    except Exception as exc:
        # rollback and expose underlying error as HTTP 500 for debugging during tests
        session.rollback()
        raise HTTPException(status_code=500, detail=f"Registration error: {exc}")
    # use model_validate to conform to newer SQLModel versions
    return UserRead.model_validate(db_user)


@app.post("/api/token")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    # normalize username (email) before lookup
    username = form_data.username.strip().lower()
    statement = select(User).where(User.email == username)
    user = session.exec(statement).first()
    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    access_token = create_access_token({"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/{user_id}", response_model=UserRead)
def get_user(user_id: int, session: Session = Depends(get_session)):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserRead.model_validate(user)


@app.get("/api/users", response_model=List[UserRead])
def list_users(session: Session = Depends(get_session), current_user: User = Depends(require_role("admin"))):
    results = session.exec(select(User)).all()
    return [UserRead.model_validate(u) for u in results]


@app.put("/api/users/{user_id}", response_model=UserRead)
def update_user(user_id: int, user_update: "UserUpdate", session: Session = Depends(get_session), current_user: User = Depends(require_role("admin"))):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    # apply updates
    if user_update.name:
        user.name = user_update.name
    if user_update.email:
        # normalize and ensure uniqueness (case-insensitive)
        new_email = user_update.email.strip().lower()
        other = session.exec(select(User).where(User.email == new_email, User.id != user_id)).first()
        if other:
            raise HTTPException(status_code=400, detail="Email already registered")
        user.email = new_email
    if user_update.role:
        # prevent an admin from demoting themselves
        if current_user.id == user_id and user_update.role != "admin":
            raise HTTPException(status_code=400, detail="Admin cannot demote themselves")
        user.role = user_update.role
    session.add(user)
    try:
        session.commit()
        session.refresh(user)
    except Exception as exc:
        session.rollback()
        raise HTTPException(status_code=500, detail=f"Update error: {exc}")
    return UserRead.model_validate(user)


@app.delete("/api/users/{user_id}")
def delete_user(user_id: int, session: Session = Depends(get_session), current_user: User = Depends(require_role("admin"))):
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    session.delete(user)
    session.commit()
    return {"detail": "User deleted"}


# Example protected route
@app.get("/api/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(get_current_user)):
    return UserRead.model_validate(current_user)

# Syllabi
@app.post("/api/syllabi", response_model=SyllabusRead)
def create_syllabus(
    syllabus: SyllabusCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("faculty")),
):
    db_syllabus = Syllabus(title=syllabus.title, description=syllabus.description, file_url=syllabus.file_url, faculty_id=current_user.id)
    session.add(db_syllabus)
    session.commit()
    session.refresh(db_syllabus)
    return SyllabusRead.from_orm(db_syllabus)


# Standardized routes: collection `/api/syllabi` and item `/api/syllabi/{id}`
@app.post("/api/syllabi/upload", response_model=SyllabusRead)
def faculty_upload_syllabus(
    title: str = Form(...),
    description: str | None = Form(None),
    upload: UploadFile = File(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("faculty")),
):
    # validate file size and type
    MAX_BYTES = 5 * 1024 * 1024  # 5MB
    ALLOWED = {"application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"}
    upload.file.seek(0, 2)
    size = upload.file.tell()
    upload.file.seek(0)
    if size > MAX_BYTES:
        raise HTTPException(status_code=400, detail="File too large")
    if upload.content_type not in ALLOWED:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {upload.content_type}")

    # save file via chosen storage backend
    file_url = storage.save_file(upload)
    db_syllabus = Syllabus(title=title, description=description, file_url=file_url, faculty_id=current_user.id)
    session.add(db_syllabus)
    session.commit()
    session.refresh(db_syllabus)
    return SyllabusRead.model_validate(db_syllabus)


@app.put("/api/syllabi/{syllabus_id}", response_model=SyllabusRead)
def faculty_update_syllabus(
    syllabus_id: int,
    syllabus_update: SyllabusUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    existing = session.get(Syllabus, syllabus_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Syllabus not found")

    # allow if admin or the faculty owner
    if not (current_user.role == "admin" or (current_user.role == "faculty" and str(current_user.id) == str(existing.faculty_id))):
        raise HTTPException(status_code=403, detail="Insufficient privileges to update syllabus")

    # update allowed fields
    existing.title = syllabus_update.title or existing.title
    existing.description = syllabus_update.description or existing.description
    existing.file_url = syllabus_update.file_url or existing.file_url
    # only admin can change faculty_id
    if current_user.role == "admin" and syllabus_update.faculty_id:
        existing.faculty_id = syllabus_update.faculty_id
    existing.updated_at = datetime.now(timezone.utc)

    session.add(existing)
    session.commit()
    session.refresh(existing)
    return SyllabusRead.model_validate(existing)


@app.get("/api/syllabi", response_model=List[SyllabusRead])
def get_all_syllabi(session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    results = session.exec(select(Syllabus)).all()
    return [SyllabusRead.model_validate(s) for s in results]


@app.get("/api/syllabi/{syllabus_id}", response_model=SyllabusRead)
def get_syllabus(syllabus_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    syllabus = session.get(Syllabus, syllabus_id)
    if not syllabus:
        raise HTTPException(status_code=404, detail="Syllabus not found")
    return SyllabusRead.model_validate(syllabus)


@app.delete("/api/syllabi/{syllabus_id}")
def delete_syllabus(syllabus_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    existing = session.get(Syllabus, syllabus_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Syllabus not found")

    # allow delete if admin or faculty owner
    if not (current_user.role == "admin" or (current_user.role == "faculty" and str(current_user.id) == str(existing.faculty_id))):
        raise HTTPException(status_code=403, detail="Insufficient privileges to delete syllabus")

    session.delete(existing)
    session.commit()
    # cleanup file from storage if present
    try:
        if existing.file_url:
            storage.delete_file(existing.file_url)
    except Exception:
        # ignore storage cleanup errors but log in production
        pass
    return {"detail": "Syllabus deleted"}

@app.get("/api/syllabi", response_model=List[Syllabus])
def list_syllabi(session: Session = Depends(get_session)):
    results = session.exec(select(Syllabus)).all()
    return results

# Notifications
@app.post("/api/notifications", response_model=NotificationRead)
def create_notification(
    notification: NotificationCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("faculty")),
):
    # optionally set the actor as metadata or enforce sender
    db_notification = Notification(user_id=notification.user_id, type=notification.type, message=notification.message, metadata_json=notification.metadata_json)
    session.add(db_notification)
    session.commit()
    session.refresh(db_notification)
    # broadcast to recipient or all
    import asyncio
    payload = {"type": "notification", "payload": NotificationRead.model_validate(db_notification).dict()}
    if db_notification.user_id:
        # personal
        asyncio.create_task(manager.send_to_user(db_notification.user_id, payload))
    else:
        asyncio.create_task(manager.broadcast(payload))
    return NotificationRead.model_validate(db_notification)


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str = ""):
    user_id = await manager.connect(websocket, token)
    if user_id is None:
        return
    try:
        while True:
            # keep the connection open; server-driven notifications will be pushed
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/api/notifications", response_model=List[NotificationRead])
def list_notifications(session: Session = Depends(get_session)):
    results = session.exec(select(Notification)).all()
    return [NotificationRead.model_validate(n) for n in results]

# Holidays
@app.post("/api/holidays", response_model=HolidayRead)
def create_holiday(
    holiday: HolidayCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("admin")),
):
    # enforce created_by as the current admin
    db_holiday = Holiday(title=holiday.title, date=holiday.date, description=holiday.description, created_by=current_user.id)
    session.add(db_holiday)
    session.commit()
    session.refresh(db_holiday)
    return HolidayRead.model_validate(db_holiday)

@app.get("/api/holidays", response_model=List[HolidayRead])
def list_holidays(session: Session = Depends(get_session)):
    results = session.exec(select(Holiday)).all()
    return [HolidayRead.model_validate(h) for h in results]
