# InterviewIQ 2.0

AI interview practice: resume parsing, question generation and answer evaluation.
Next.js frontend, FastAPI backend, PostgreSQL and Google Gemini.

## Requirements

- Python 3.12
- Node.js 22
- PostgreSQL 16
- A Gemini API key

Commands below are for macOS and Linux. On Windows PowerShell, activate the
virtual environment with `venv\Scripts\Activate.ps1` and use `copy` instead of
`cp`.

## Database

Create a development database and a separate test database:

```bash
createdb interviewiq_v2
createdb interviewiq_v2_test
```

Both should use UTF-8 encoding.

## Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then edit .env
alembic upgrade head
uvicorn app.main:app --reload
```

The API runs at http://localhost:8000, with docs at http://localhost:8000/docs.
Run these commands from `backend/`: uploaded resumes are saved relative to it.

## Frontend

In a second terminal:

```bash
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
# backend/ (with the virtual environment active)
pytest

# frontend/
npm run lint
npm run typecheck
npm run build      # downloads Google Fonts, so it needs network access
```

**Warning:** `pytest` drops all tables in `TEST_DATABASE_URL` when it finishes.
Never point it at a database you want to keep.

The same checks run in GitHub Actions (`.github/workflows/ci.yml`).
