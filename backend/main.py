from backend.api.geography import router as geography_router
from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ml.inference.predictor import load_models
from ml.inference.research_config import load_research_manifest


app = FastAPI(
    title="FrostRoute API",

    description=(
        "Experimental winter weather intelligence "
        "and spatial weather analysis platform."
    ),

    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],

    allow_credentials=False,

    allow_methods=["GET", "POST"],

    allow_headers=["Content-Type"]
)


@app.get("/")
def root():

    return {
        "application": "FrostRoute",
        "version": "1.0.0",
        "status": "running",
        "documentation": "/docs",
        "health": "/health",
        "experimental": True
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "service": "FrostRoute API",

        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    }


@app.get("/api/v1/model/info")
def model_info():

    regressor, classifier = load_models()
    manifest = load_research_manifest()
    dataset = manifest["dataset"]
    coverage = manifest["inference_coverage"]

    return {
        "model_version": manifest["experiment_id"],

        "experiment_id": manifest["experiment_id"],

        "regression_model":
            type(regressor["model"]).__name__,

        "classification_model":
            type(classifier["model"]).__name__,

        "selected_regressor":
            manifest["models"]["selected_regressor"],

        "features": regressor["features"],

        "feature_count":
            len(regressor["features"]),

        "training_years": regressor["training_years"],

        "validation_year": regressor["validation_year"],

        "training_samples": regressor["training_samples"],

        "test_period": {
            "start": "2025-01-01",
            "end": "2025-08-24"
        },

        "dataset": {
            "station_count": dataset["station_count"],
            "cleaned_observations": dataset["cleaned_observations"],
            "training_observations": dataset["training_observations"],
            "validation_observations": dataset["validation_observations"],
            "independent_test_observations": dataset["independent_test_observations"],
        },

        "inference_coverage": {
            "min_latitude": coverage["min_latitude"],
            "max_latitude": coverage["max_latitude"],
            "min_longitude": coverage["min_longitude"],
            "max_longitude": coverage["max_longitude"],
            "validated_for_forecasts": coverage["validated_for_forecasts"],
            "validated_for_road_conditions": coverage["validated_for_road_conditions"],
            "description": coverage["description"],
        },

        "classification_threshold": classifier["threshold"],

        "forecast_validated": False,

        "road_level_validated": False,

        "disclaimer": (
            "Experimental weather estimates. "
            "Not a travel safety assessment."
        )
    }


from backend.api.intelligence import router

app.include_router(router)


from backend.api.analysis import router as analysis_router

app.include_router(analysis_router)


from backend.api.scenarios import router as scenarios_router

app.include_router(scenarios_router)


from backend.api.journey import router as journey_router

app.include_router(journey_router)


import logging

from backend.core.middleware import request_middleware

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s"
)

app.middleware("http")(request_middleware)


app.include_router(geography_router)
