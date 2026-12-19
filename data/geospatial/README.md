# MausamMitra Geographical Intelligence

## Required datasets

- India ADM1: State and union territory identification.
- GeoNames India: Nearest populated place identification.

## Environment setup

From the repository root, run:

    uv pip install -r requirements.txt
    python scripts/download_boundaries.py
    mkdir -p data/geospatial/localities
    curl -fL --retry 2 https://download.geonames.org/export/dump/IN.zip -o data/geospatial/localities/IN.zip
    python -m zipfile -e data/geospatial/localities/IN.zip data/geospatial/localities/
    sha256sum data/geospatial/localities/IN.txt
    python scripts/preprocess_localities.py

Compare the downloaded source checksum against
metadata/localities_manifest.json before preprocessing
when reproducing the original dataset.

GeoNames is periodically updated. New snapshots require
fresh validation and updated provenance metadata.

## Spatial identification

- Shapely STRtree for state boundaries.
- SciPy cKDTree for nearest populated places.
- Spherical coordinate representation.
- Same-state filtering.
- Maximum locality identification distance of 25 km.

Locality names represent approximate nearby places,
not authoritative administrative addresses.

## Dataset verification

The ADM1 downloader validates the boundary identity,
feature count and SHA-256 checksum.

The ADM2 candidate dataset is not used because its
feature count differed from the published metadata.

## Sources and attribution

- GeoNames: https://www.geonames.org/ (CC BY 4.0)
- geoBoundaries: https://www.geoboundaries.org/
- DataMeet: https://projects.datameet.org/maps/states/

ADM1 source license: CC BY 2.5 IN, as recorded in metadata.

Raw and processed geographical datasets are excluded
from Git. Metadata and reproducibility scripts are tracked.
