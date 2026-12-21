def test_database_connection(db):
    result = db.execute(
        __import__("sqlalchemy").text("SELECT 1")
    )

    assert result.scalar() == 1