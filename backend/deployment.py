"""Single-origin Render entry point, leaving the local API entry point unchanged."""
from pathlib import Path

from fastapi import Request, HTTPException
from fastapi.responses import FileResponse

from backend.main import app

DIST = (Path(__file__).resolve().parents[1] / "frontend" / "dist").resolve()
INDEX = DIST / "index.html"


@app.middleware("http")
async def serve_home(request: Request, call_next):
    if request.method in ("GET", "HEAD") and request.url.path == "/":
        return FileResponse(INDEX, headers={"Cache-Control": "no-cache"})
    return await call_next(request)


@app.get("/{frontend_path:path}", include_in_schema=False)
@app.head("/{frontend_path:path}", include_in_schema=False)
def serve_frontend(frontend_path: str):
    # Existing API routes remain registered before the frontend fallback.
    # Never substitute HTML for a missing API endpoint or missing file.
    first_segment = frontend_path.split("/", 1)[0]
    if first_segment in {"api", "health", "docs", "redoc", "openapi.json"}:
        raise HTTPException(status_code=404)
    resolved = (DIST / frontend_path).resolve()
    if not resolved.is_relative_to(DIST):
        raise HTTPException(status_code=404)
    if resolved.is_file():
        return FileResponse(resolved)
    if first_segment == "assets" or Path(frontend_path).suffix:
        raise HTTPException(status_code=404)
    return FileResponse(INDEX, headers={"Cache-Control": "no-cache"})
