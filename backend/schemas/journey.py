from pydantic import (
    BaseModel,
    ConfigDict,
    AwareDatetime,
    model_validator,
)

from backend.schemas.requests import Coordinates


class JourneyRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        allow_inf_nan=False,
    )

    origin: Coordinates
    destination: Coordinates
    departure_time: AwareDatetime
    include_weather: bool = False

    @model_validator(mode="after")
    def validate_locations(self):
        if self.origin == self.destination:
            raise ValueError(
                "Origin and destination must differ"
            )

        return self
