"""Add independent report feedback."""
from alembic import op
revision='0002'
down_revision='0001'
branch_labels=None
depends_on=None

def upgrade():
    from app.main import ReportFeedback
    ReportFeedback.__table__.create(bind=op.get_bind(),checkfirst=True)

def downgrade():
    op.drop_table('report_feedback')
