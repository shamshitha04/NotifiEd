"""add unique email constraint/index

Revision ID: 0002_unique_email
Revises: 0001_create_tables
Create Date: 2025-10-15 00:10:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import text

revision = '0002_unique_email'
down_revision = '0001_create_tables'
branch_labels = None
depends_on = None


def upgrade():
    # Attempt to create a case-insensitive unique index for Postgres using lower(email)
    conn = op.get_bind()
    dialect = conn.dialect.name
    if dialect == 'postgresql':
        op.execute(text('CREATE UNIQUE INDEX IF NOT EXISTS ux_user_email_ci ON "user" (lower(email));'))
    else:
        # For SQLite and others, create a unique index on email (emails are normalized by app)
        op.create_index('ux_user_email', 'user', ['email'], unique=True)


def downgrade():
    conn = op.get_bind()
    dialect = conn.dialect.name
    if dialect == 'postgresql':
        op.execute(text('DROP INDEX IF EXISTS ux_user_email_ci;'))
    else:
        op.drop_index('ux_user_email', table_name='user')
