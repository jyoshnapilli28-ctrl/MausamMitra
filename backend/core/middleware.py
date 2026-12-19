import logging

from time import perf_counter
from uuid import uuid4
from threading import Lock

from fastapi import Request
from fastapi.responses import JSONResponse


logger = logging.getLogger("frostroute")

analysis_lock = Lock()

EXPENSIVE_ENDPOINTS = {
    "/api/v1/analysis",
    "/api/v1/scenarios/compare",
    "/api/v1/journey/plan"
}


async def request_middleware(
    request: Request,
    call_next
):

    request_id = str(uuid4())

    start = perf_counter()

    acquired = False

    try:

        if (
            request.method == "POST"
            and request.url.path in EXPENSIVE_ENDPOINTS
        ):

            acquired = analysis_lock.acquire(
                blocking=False
            )

            if not acquired:

                return JSONResponse(
                    status_code=429,
                    content={
                        "detail": (
                            "Analysis engine is busy. "
                            "Please retry shortly."
                        ),
                        "request_id": request_id
                    },
                    headers={
                        "Retry-After": "10",
                        "X-Request-ID": request_id
                    }
                )

        response = await call_next(request)

        elapsed = perf_counter() - start

        response.headers[
            "X-Request-ID"
        ] = request_id

        response.headers[
            "X-Process-Time"
        ] = f"{elapsed:.4f}"

        logger.info(
            "%s %s status=%s duration=%.4fs id=%s",
            request.method,
            request.url.path,
            response.status_code,
            elapsed,
            request_id
        )

        return response

    except Exception:

        logger.exception(
            "Unhandled error. Request ID: %s",
            request_id
        )

        return JSONResponse(
            status_code=500,
            content={
                "detail": "Internal server error",
                "request_id": request_id
            },
            headers={
                "X-Request-ID": request_id
            }
        )

    finally:

        if acquired:

            analysis_lock.release()
