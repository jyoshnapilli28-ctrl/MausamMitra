import numpy as np
import pandas as pd
import pytest

from backend.services import localities


@pytest.fixture
def locality_dataset(tmp_path, monkeypatch):

    path = tmp_path / "localities.csv"

    data = pd.DataFrame({
        "geonameid": ["101", "102", "103"],
        "name": ["Alpha", "Beta", "Gamma"],
        "latitude": [28.50, 28.60, 29.50],
        "longitude": [77.10, 77.10, 77.10],
        "feature_code": ["PPL", "PPL", "PPL"],
        "population": [1000, 2000, 3000],
        "admin1_code": ["01", "01", "02"],
        "admin2_code": ["001", "002", "003"],
    })

    data.to_csv(path, index=False)

    monkeypatch.setattr(
        localities, "LOCALITY_FILE", path
    )

    def identify_state(lat, lon):
        return {
            "state": "State A" if lat < 29 else "State B",
            "status": "available",
        }

    monkeypatch.setattr(
        localities, "identify_state", identify_state
    )

    localities.load_locality_index.cache_clear()

    yield path

    localities.load_locality_index.cache_clear()


def test_spherical_coordinates():
    points = localities.spherical_coordinates(
        [0, 90], [0, 0]
    )

    assert points.shape == (2, 3)

    np.testing.assert_allclose(
        np.linalg.norm(points, axis=1),
        [1, 1],
    )


def test_zero_chord_distance():
    assert localities.chord_to_km(0) == 0


def test_antipodal_distance():
    assert localities.chord_to_km(2) == pytest.approx(
        np.pi * localities.EARTH_RADIUS_KM
    )


def test_load_index(locality_dataset):
    tree, data = localities.load_locality_index()

    assert len(data) == 3
    assert tree.n == 3
    assert data.iloc[0]["geonameid"] == "101"
    assert data.iloc[0]["admin1_code"] == "01"


def test_index_is_cached(locality_dataset):
    first = localities.load_locality_index()
    second = localities.load_locality_index()

    assert first is second


def test_exact_locality(locality_dataset):
    result = localities.nearest_locality(28.50, 77.10)

    assert result["locality"] == "Alpha"
    assert result["distance_km"] == pytest.approx(0)
    assert result["status"] == "available"
    assert result["approximate"] is True
    assert result["source"] == "GeoNames"


def test_nearest_locality(locality_dataset):
    result = localities.nearest_locality(28.59, 77.10)

    assert result["locality"] == "Beta"
    assert result["distance_km"] < 2


def test_distance_limit(locality_dataset):
    result = localities.nearest_locality(28.00, 77.10)

    assert result["locality"] is None
    assert result["state"] == "State A"
    assert result["status"] == "unavailable"


def test_cross_state_candidate_rejected(
    locality_dataset, monkeypatch
):
    def identify_state(lat, lon):
        return {
            "state": "State B" if lat == 28.50 else "State A",
            "status": "available",
        }

    monkeypatch.setattr(
        localities, "identify_state", identify_state
    )

    result = localities.nearest_locality(28.51, 77.10)

    assert result["locality"] == "Beta"
    assert result["state"] == "State A"


def test_unknown_state(locality_dataset, monkeypatch):
    monkeypatch.setattr(
        localities,
        "identify_state",
        lambda lat, lon: {
            "state": None,
            "status": "unavailable",
        },
    )

    result = localities.nearest_locality(28.50, 77.10)

    assert result["locality"] is None
    assert result["status"] == "unavailable"


@pytest.mark.parametrize("lat,lon", [
    (91, 77),
    (-91, 77),
    (28, 181),
    (28, -181),
    (float("nan"), 77),
    (28, float("inf")),
])
def test_invalid_coordinates(lat, lon):
    with pytest.raises(ValueError):
        localities.nearest_locality(lat, lon)


def test_duplicate_ids_rejected(locality_dataset):
    data = pd.read_csv(locality_dataset)

    data.loc[1, "geonameid"] = data.loc[0, "geonameid"]
    data.to_csv(locality_dataset, index=False)

    with pytest.raises(ValueError):
        localities.load_locality_index()


def test_empty_dataset_rejected(locality_dataset):
    data = pd.read_csv(locality_dataset)
    data.iloc[:0].to_csv(locality_dataset, index=False)

    with pytest.raises(ValueError):
        localities.load_locality_index()


def test_invalid_dataset_coordinates(locality_dataset):
    data = pd.read_csv(locality_dataset)
    data.loc[0, "latitude"] = 100
    data.to_csv(locality_dataset, index=False)

    with pytest.raises(ValueError):
        localities.load_locality_index()
