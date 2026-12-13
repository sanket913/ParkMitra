"""Baseline existing prototype tables and install PostGIS spatial index.

Revision ID: 0001
"""
from alembic import op
from sqlalchemy import text
revision = '0001'
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    # Baselines both fresh databases and pre-Alembic prototype installations.
    from app.main import Base
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind, checkfirst=True)
    if bind.dialect.name == 'postgresql':
        op.execute('CREATE EXTENSION IF NOT EXISTS postgis')
        op.execute('ALTER TABLE parking_zones ADD COLUMN IF NOT EXISTS location geography(Point,4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(lng, lat),4326)::geography) STORED')
        op.execute('CREATE INDEX IF NOT EXISTS ix_parking_zones_location ON parking_zones USING GIST (location)')

def downgrade():
    bind = op.get_bind()
    if bind.dialect.name == 'postgresql':
        op.execute('DROP INDEX IF EXISTS ix_parking_zones_location')
        op.execute('ALTER TABLE parking_zones DROP COLUMN IF EXISTS location')
    # Baseline tables can predate this migration and are deliberately retained.
