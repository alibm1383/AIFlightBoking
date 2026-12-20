"""Run the unchanged identity application against the test database."""
from datetime import datetime, timezone
import os
from pathlib import Path

if os.environ.get("AIFLIGHT_INTEGRATION") != "1":
    raise RuntimeError("Run through tests/integration/run.py only")

# Set the test-only storage path before importing the unchanged application.
from app.core.config import Settings
Settings.STATIC_DIR = property(lambda self: Path(os.environ["INTEGRATION_STATIC_DIR"]))
Path(os.environ["INTEGRATION_STATIC_DIR"], "uploads").mkdir(parents=True, exist_ok=True)

from app.main import app
from app.database import SessionLocal
from app.core.modules.users.models import User, Admin
from app.core.security import get_password_hash
import uvicorn

with SessionLocal() as db:
    airline = db.query(User).filter_by(PhoneNumber="09120000002").one()
    airline.PasswordHash = get_password_hash("Integration123!")
    admin = User(
        RoleId=1, PhoneNumber="09120000001", PasswordHash=get_password_hash("Integration123!"),
        IsActive=True, CreatedAt=datetime.now(timezone.utc),
    )
    db.add(admin)
    db.flush()
    db.add(Admin(UserId=admin.Id, FirstName="مدیر", LastName="آزمایشی", Gender=0))
    db.commit()

uvicorn.run(app, host="127.0.0.1", port=int(os.environ["IDENTITY_PORT"]), log_level="warning")
