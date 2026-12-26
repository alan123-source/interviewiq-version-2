import os

import pytest
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from app.core.rate_limit import limiter
from app.db.dependencies import get_db
from app.db.session import Base
from app.main import app


load_dotenv()

# Always use the dedicated test database.
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL")

if not TEST_DATABASE_URL:
    raise RuntimeError(
        "TEST_DATABASE_URL environment variable is not configured."
    )


TRUSTED_ORIGIN = "http://localhost:3000"

test_engine = create_engine(
    TEST_DATABASE_URL,
    pool_pre_ping=True,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
    join_transaction_mode="create_savepoint",
)


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    # Import models so SQLAlchemy knows all table definitions.
    import app.models

    Base.metadata.create_all(bind=test_engine)

    yield

    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


@pytest.fixture(autouse=True)
def reset_rate_limits():
    limiter.clear()
    yield


@pytest.fixture
def db():
    connection = test_engine.connect()
    transaction = connection.begin()

    session = TestingSessionLocal(bind=connection)

    try:
        yield session
    finally:
        session.close()

        # Roll back the outer test transaction.
        if transaction.is_active:
            transaction.rollback()

        connection.close()


@pytest.fixture
def client(db):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    try:
        # Registration and login require a trusted Origin, as a browser sends
        with TestClient(
            app, headers={"Origin": TRUSTED_ORIGIN}
        ) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_db, None)
