"""Add immutable moderation exclusions."""
from alembic import op
revision='0003'
down_revision='0002'
branch_labels=None
depends_on=None

def upgrade():
    from app.main import ReportModeration
    ReportModeration.__table__.create(bind=op.get_bind(),checkfirst=True)

def downgrade():
    op.drop_table('report_moderation')
