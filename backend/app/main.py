
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.csrf import CSRF_HEADER_NAME, csrf_middleware
from app.core.logging import configure_logging, log_requests
from app.db.dependencies import get_db

from app.routers.user import router as user_router
from app.routers.resume import router as resume_router
from app.routers.interview import router as interview_router
from app.routers.question import router as question_router
from app.routers.answer import router as answer_router
from app.routers.interview_report import router as interview_report_router
from app.routers.recommendation import router as recommendation_router
from app.routers.analytics import router as analytics_router

configure_logging()

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    version="1.0.0",
)

# The middleware added last runs first: CORS must wrap CSRF
# so that the browser can read a CSRF rejection.
app.middleware("http")(csrf_middleware)
app.middleware("http")(log_requests)


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", CSRF_HEADER_NAME],
)

app.include_router(user_router)
app.include_router(resume_router)
app.include_router(interview_router)
app.include_router(question_router)
app.include_router(answer_router)
app.include_router(interview_report_router)
app.include_router(recommendation_router)
app.include_router(analytics_router)


@app.get("/")
def root():
    return {
        "message": "InterviewIQ backend is running",
        "environment": settings.APP_ENV,
    }

@app.get("/health/db")
def database_health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))

    return {
        "status": "healthy",
        "database": "connected",
    }