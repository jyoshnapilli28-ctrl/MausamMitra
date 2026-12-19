import pytest

from backend.optimization.journey_sampling import (
    adaptive_sample,
)


GEOMETRY = [
    [77.103, 28.567],
    [76.950, 29.500],
    [76.883, 30.733],
]


@pytest.mark.parametrize("budget", [2, 3, 6, 12, 36])
def test_sampling_budget(budget):
    result = adaptive_sample(
        GEOMETRY,
        max_samples=budget,
    )

    assert 2 <= result["sample_count"] <= budget
    assert len(result["samples"]) == result["sample_count"]


def test_preserves_route_endpoints():
    result = adaptive_sample(GEOMETRY)
    first = result["samples"][0]
    last = result["samples"][-1]

    assert first["latitude"] == pytest.approx(28.567)
    assert first["longitude"] == pytest.approx(77.103)
    assert last["latitude"] == pytest.approx(30.733)
    assert last["longitude"] == pytest.approx(76.883)

    assert first["geometry_fraction"] == pytest.approx(0)
    assert last["geometry_fraction"] == pytest.approx(1)


def test_samples_are_ordered():
    samples = adaptive_sample(GEOMETRY)["samples"]

    distances = [
        item["distance_from_origin_km"]
        for item in samples
    ]

    fractions = [
        item["geometry_fraction"]
        for item in samples
    ]

    assert distances == sorted(distances)
    assert fractions == sorted(fractions)
    assert all(0 <= value <= 1 for value in fractions)


def test_short_route_preserves_two_endpoints():
    result = adaptive_sample([
        [77.10, 28.56],
        [77.11, 28.57],
    ])

    assert result["sample_count"] == 2


@pytest.mark.parametrize("budget", [0, 1, -1])
def test_invalid_budget(budget):
    with pytest.raises(ValueError):
        adaptive_sample(GEOMETRY, max_samples=budget)


@pytest.mark.parametrize(
    "interval",
    [0, -20, float("nan"), float("inf")],
)
def test_invalid_interval(interval):
    with pytest.raises(ValueError):
        adaptive_sample(
            GEOMETRY,
            min_interval_km=interval,
        )


@pytest.mark.parametrize("geometry", [
    [],
    [[77, 28]],
    [[77, 28], [77, 28]],
    [[181, 28], [77, 29]],
    [[77, 91], [77, 29]],
    [[float("nan"), 28], [77, 29]],
])
def test_invalid_geometry(geometry):
    with pytest.raises(ValueError):
        adaptive_sample(geometry)
