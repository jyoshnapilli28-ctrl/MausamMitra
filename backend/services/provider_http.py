"""Bounded Open-Meteo transport and short-lived per-process response cache."""
from collections import OrderedDict
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import logging
import os
from threading import Lock
from time import monotonic

import requests

log = logging.getLogger(__name__)
_cache = OrderedDict()
_lock = Lock()
_backoff_until = 0.0
_TTL_SECONDS = 180
_CACHE_LIMIT = 16


def _retry_delay(response, default):
    try:
        value = response.headers.get("Retry-After")
        if value:
            try:
                return max(default, float(value))
            except ValueError:
                retry_at = parsedate_to_datetime(value)
                return max(default, (retry_at - datetime.now(timezone.utc)).total_seconds())
    except (AttributeError, TypeError, ValueError, OverflowError):
        pass
    return default


def get_provider_json(url, params, timeout=30):
    """Return the actual provider JSON and its original retrieval time.

    In deployed mode, cache identical requests briefly, preserve timestamps and
    stop repeatedly contacting an unavailable or rate-limited provider.
    """
    global _backoff_until
    deployed = os.getenv("RENDER", "").lower() == "true"
    key = (url, tuple(sorted((k, str(v)) for k, v in params.items())))
    if deployed:
        with _lock:
            now = monotonic()
            cached = _cache.get(key)
            if cached is not None:
                expires, payload, retrieved = cached
                if expires > now:
                    _cache.move_to_end(key)
                    return payload, retrieved
                del _cache[key]
            if now < _backoff_until:
                raise requests.RequestException("Open-Meteo temporarily unavailable; retry later")

    response = None
    try:
        response = requests.get(url, params=params, timeout=(4, 10) if deployed else timeout)
        response.raise_for_status()
        payload = response.json()
    except (requests.RequestException, ValueError) as exc:
        status = getattr(response, "status_code", None)
        reason = ""
        if isinstance(status, int) and status >= 400:
            try:
                error = response.json()
                if isinstance(error, dict):
                    reason = str(error.get("reason", ""))[:240].replace("\n", " ").replace("\r", " ")
            except (ValueError, requests.RequestException):
                pass
        log.warning("Open-Meteo request failed: HTTP=%s error=%s reason=%s",
                    status, type(exc).__name__, reason)
        if deployed:
            delay = 0
            if status in (403, 429):
                delay = _retry_delay(response, 60)
            elif status in (502, 503, 504) or isinstance(exc, (requests.Timeout, requests.ConnectionError)):
                delay = _retry_delay(response, 15)
            if delay:
                with _lock:
                    _backoff_until = max(_backoff_until, monotonic() + delay)
        raise

    retrieved = datetime.now(timezone.utc)
    if deployed and isinstance(payload, (dict, list)):
        # Do not cache explicit provider error payloads.
        entries = payload if isinstance(payload, list) else [payload]
        if entries and all(isinstance(item, dict) and not item.get("error") for item in entries):
            with _lock:
                _cache[key] = (monotonic() + _TTL_SECONDS, payload, retrieved)
                _cache.move_to_end(key)
                while len(_cache) > _CACHE_LIMIT:
                    _cache.popitem(last=False)
    return payload, retrieved
