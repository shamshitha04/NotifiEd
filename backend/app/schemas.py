from typing import Optional
from datetime import datetime, date
from sqlmodel import SQLModel, Field


class UserCreate(SQLModel):
    name: str
    email: str
    password: str
    role: Optional[str] = "student"


class UserRead(SQLModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime


class UserUpdate(SQLModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None


class SyllabusCreate(SQLModel):
    title: str
    description: Optional[str] = None
    file_url: Optional[str] = None


class SyllabusUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    file_url: Optional[str] = None
    faculty_id: Optional[int] = None


class SyllabusRead(SQLModel):
    id: int
    title: str
    description: Optional[str]
    file_url: Optional[str]
    faculty_id: Optional[int]
    updated_at: datetime


class NotificationCreate(SQLModel):
    user_id: Optional[int] = None
    type: str
    message: str
    metadata_json: Optional[str] = None


class NotificationRead(SQLModel):
    id: int
    user_id: Optional[int]
    type: str
    message: str
    metadata_json: Optional[str]
    read: bool
    created_at: datetime


class HolidayCreate(SQLModel):
    title: str
    date: date
    description: Optional[str] = None


class HolidayRead(SQLModel):
    id: int
    title: str
    date: date
    description: Optional[str]
    created_by: Optional[int]
    created_at: datetime
