"""In-memory sliding window rate limiting.

Counts are kept per process. This is enough for a single backend instance;
several instances or workers would need a shared store.
"""
import math
import threading
import time
from collections import deque

from fastapi import Depends, HTTPException, Request, status

from app.core.auth import get_current_user
from app.core.config import settings
from app.models.user import User

MAX_KEYS = 10_000


class RateLimiter:
    def __init__(self):
        self._hits: dict[str, tuple[deque, int]] = {}
        self._lock = threading.Lock()

    def hit(self, key: str, limit: int, window: int) -> None:
        if not settings.RATE_LIMIT_ENABLED:
            return
        now = time.monotonic()
        with self._lock:
            if len(self._hits) >= MAX_KEYS:
                self._prune(now)
            hits, _ = self._hits.setdefault(key, (deque(), window))
            while hits and hits[0] <= now - window:
                hits.popleft()
            if len(hits) >= limit:
                retry_after = max(1, math.ceil(hits[0] + window - now))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please try again later.",
                    headers={"Retry-After": str(retry_after)},
                )
            hits.append(now)

    def reset(self, key: str) -> None:
        with self._lock:
            self._hits.pop(key, None)

    def clear(self) -> None:
        with self._lock:
            self._hits.clear()

    def _prune(self, now: float) -> None:
        expired = [
            key
            for key, (hits, window) in self._hits.items()
            if not hits or hits[-1] <= now - window
        ]
        for key in expired:
            del self._hits[key]


limiter = RateLimiter()


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def limit_per_user(scope: str, limit: int, window: int = 3600):
    def dependency(current_user: User = Depends(get_current_user)) -> None:
        limiter.hit(f"{scope}:{current_user.id}", limit, window)

    return Depends(dependency)
