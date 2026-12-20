# Build the existing React app and serve it alongside FastAPI.
FROM node:22-bookworm-slim AS frontend-build
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN VITE_API_BASE_URL=same-origin npm run build

FROM python:3.12-slim-bookworm
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PIP_NO_CACHE_DIR=1 \
    OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
COPY requirements-render.txt .
RUN pip install --no-cache-dir -r requirements-render.txt
COPY backend/ backend/
COPY ml/ ml/
COPY reports/ reports/
COPY data/ data/
COPY --from=frontend-build /build/frontend/dist frontend/dist
# Fail the build rather than silently deploying without the original trained models.
RUN python -c "from ml.inference.predictor import load_models; load_models()" \
    && test -s data/geospatial/boundaries/india_adm1.geojson \
    && test -s data/geospatial/localities/india_localities.csv
RUN addgroup --system appuser && adduser --system --ingroup appuser appuser
USER appuser
EXPOSE 10000
CMD ["sh", "-c", "exec uvicorn backend.deployment:app --host 0.0.0.0 --port ${PORT:-10000} --workers 1"]
