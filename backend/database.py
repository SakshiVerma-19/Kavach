# backend/database.py
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Configured to look for MySQL URL, falls back to SQLite for instant local execution
# Resolve sqlite path to be absolute relative to database.py file's directory
# This ensures both the main app and any scripts point to the SAME database file!
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ORIGINAL_DB_PATH = os.path.join(BASE_DIR, "kavach.db")

# If running in Zoho Catalyst hosted environment, use writable /tmp
if os.getenv("X_ZOHO_CATALYST_LISTEN_PORT"):
    import shutil
    DB_FILE_PATH = "/tmp/kavach.db"
    # Copy pre-seeded db file from read-only directory to writable /tmp if not present
    if not os.path.exists(DB_FILE_PATH) and os.path.exists(ORIGINAL_DB_PATH):
        try:
            shutil.copy(ORIGINAL_DB_PATH, DB_FILE_PATH)
            os.chmod(DB_FILE_PATH, 0o666)  # Ensure read/write permission
        except Exception as e:
            print("Failed to copy pre-seeded database to /tmp:", e)
else:
    DB_FILE_PATH = ORIGINAL_DB_PATH

DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    f"sqlite:///{DB_FILE_PATH}"
)

# SQLite specific config (ignored by MySQL)
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL, 
    connect_args=connect_args
)

SessionLocal = sessionmaker(
    autocommit=False, 
    autoflush=False, 
    bind=engine
)

Base = declarative_base()

# Dependency to yield database sessions in FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
