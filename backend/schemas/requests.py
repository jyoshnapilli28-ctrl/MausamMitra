from datetime import datetime

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    AwareDatetime,
    model_validator
)


class Coordinates(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        allow_inf_nan=False
    )

    latitude: float = Field(
        ge=-90,
        le=90
    )

    longitude: float = Field(
        ge=-180,
        le=180
    )


class WeatherRequest(Coordinates):

    include_daily: bool = False

    forecast_days: int = Field(
        default=3,
        ge=1,
        le=7
    )


class PredictionRequest(Coordinates):

    temperature_c: float = Field(
        ge=-50,
        le=60
    )

    dew_point_c: float = Field(
        ge=-80,
        le=50
    )

    wind_speed_ms: float = Field(
        ge=0,
        le=100
    )

    timestamp: AwareDatetime

    @model_validator(mode="after")
    def validate_dew_point(self):

        if (
            self.dew_point_c
            > self.temperature_c + 0.5
        ):
            raise ValueError(
                "Dew point exceeds temperature"
            )

        return self


class AnalysisRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        allow_inf_nan=False
    )

    origin: Coordinates

    destination: Coordinates

    reference_time: AwareDatetime

    interval_km: float = Field(
        default=30,
        ge=20,
        le=100
    )

    @model_validator(mode="after")
    def validate_locations(self):

        if self.origin == self.destination:

            raise ValueError(
                "Origin and destination must differ"
            )

        return self


class ScenarioComparisonRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        allow_inf_nan=False
    )

    origin: Coordinates

    destination: Coordinates

    reference_times: list[AwareDatetime] = Field(
        min_length=2,
        max_length=3
    )

    interval_km: float = Field(
        default=30,
        ge=20,
        le=100
    )

    @model_validator(mode="after")
    def validate_scenarios(self):

        if self.origin == self.destination:

            raise ValueError(
                "Origin and destination must differ"
            )

        if len(set(self.reference_times)) != len(
            self.reference_times
        ):

            raise ValueError(
                "Reference times must be distinct"
            )

        return self
