import logging

from fastapi import (
    APIRouter,
    HTTPException,
    Query
)

from backend.schemas.requests import (
    WeatherRequest,
    PredictionRequest
)

from backend.services.geocoding import (
    search_location,
    GeocodingError
)

from backend.services.weather import (
    fetch_forecast,
    WeatherServiceError
)

from backend.services.daily_weather import (
    fetch_daily_forecast
)

from backend.services import weatherapi_fallback

from ml.inference.predictor import (
    predict_visibility
)


log = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1",
    tags=["Weather Intelligence"]
)


@router.get("/locations/search")
def locations(
    q: str = Query(
        min_length=2,
        max_length=200
    )
):

    try:

        results = search_location(q)

        return {
            "query": q,
            "count": len(results),
            "results": results,
            "attribution":
                "OpenStreetMap contributors"
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except GeocodingError as exc:

        raise HTTPException(
            status_code=502,
            detail="Location service unavailable"
        ) from exc


@router.post("/weather/forecast")
def weather(request: WeatherRequest):

    try:

        result = fetch_forecast(
            latitude=request.latitude,
            longitude=request.longitude,
            forecast_days=request.forecast_days
        )

        if request.include_daily:
            try:
                result["daily"] = fetch_daily_forecast(
                    latitude=request.latitude,
                    longitude=request.longitude,
                    forecast_days=request.forecast_days
                )
                result["daily_status"] = "available"

            except WeatherServiceError as exc:
                log.warning("Open-Meteo daily forecast failed: %s", exc)
                result["daily"] = None
                result["daily_status"] = "unavailable"

        return result

    except WeatherServiceError as exc:

        log.warning("Open-Meteo hourly forecast failed: %s", exc)
        if weatherapi_fallback.configured():
            try:
                return weatherapi_fallback.fetch_consumer_forecast(
                    request.latitude, request.longitude,
                    request.forecast_days, request.include_daily
                )
            except WeatherServiceError as fallback_error:
                log.warning("Consumer fallback forecast failed: %s", fallback_error)
        raise HTTPException(
            status_code=502,
            detail="Weather service unavailable"
        ) from exc


@router.post("/ml/predict")
def prediction(request: PredictionRequest):

    try:

        return predict_visibility(
            **request.model_dump()
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc
