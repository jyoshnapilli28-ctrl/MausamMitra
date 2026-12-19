import hashlib
import json

from pathlib import Path

import requests


ROOT = Path(__file__).resolve().parents[1]

METADATA = ROOT / "data/geospatial/metadata"
BOUNDARIES = ROOT / "data/geospatial/boundaries"

EXPECTED_SHA256 = (
    "dd6318049544f0d13df2c66a53698e98be"
    "4f8b08c13916cce31933cf08dd4c40"
)


def checksum(path):
    with path.open("rb") as file:
        return hashlib.file_digest(
            file, "sha256"
        ).hexdigest()


def validate(path):

    digest = checksum(path)

    if digest != EXPECTED_SHA256:
        raise ValueError("Boundary checksum mismatch")

    data = json.loads(
        path.read_text(encoding="utf-8")
    )

    if data.get("type") != "FeatureCollection":
        raise ValueError("Invalid GeoJSON collection")

    features = data["features"]

    if len(features) != 36:
        raise ValueError("Unexpected state boundary count")

    ids = [
        f["properties"]["shapeID"]
        for f in features
    ]

    if len(set(ids)) != 36:
        raise ValueError("Duplicate boundary identifiers")

    return len(features), digest


def main():

    BOUNDARIES.mkdir(
        parents=True, exist_ok=True
    )

    metadata = json.loads(
        (METADATA / "india_adm1_metadata.json")
        .read_text(encoding="utf-8")
    )

    if (
        metadata["boundaryISO"] != "IND"
        or metadata["boundaryType"] != "ADM1"
        or metadata["boundaryID"] != "IND-ADM1-93758946"
        or int(metadata["admUnitCount"]) != 36
    ):
        raise ValueError("Unexpected ADM1 metadata")

    destination = BOUNDARIES / "india_adm1.geojson"
    temporary = destination.with_suffix(".tmp")

    if destination.exists():

        print("Validating existing ADM1 dataset...")

        count, digest = validate(destination)

    else:

        print("Downloading verified ADM1 dataset...")

        try:
            with requests.get(
                metadata["gjDownloadURL"],
                stream=True,
                timeout=(15, 120),
            ) as response:

                response.raise_for_status()

                with temporary.open("wb") as output:
                    for chunk in response.iter_content(
                        chunk_size=1024 * 1024
                    ):
                        if chunk:
                            output.write(chunk)

            count, digest = validate(temporary)

            temporary.replace(destination)

        finally:
            temporary.unlink(missing_ok=True)

    manifest = [{
        "level": "ADM1",
        "boundary_id": metadata["boundaryID"],
        "represented_year":
            metadata["boundaryYearRepresented"],
        "source": metadata["boundarySource"],
        "license": metadata["boundaryLicense"],
        "license_source": metadata["licenseSource"],
        "download_url": metadata["gjDownloadURL"],
        "features": count,
        "bytes": destination.stat().st_size,
        "sha256": digest,
        "validation_status": "verified",
    }]

    (METADATA / "download_manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n",
        encoding="utf-8",
    )

    print("Features:", count)
    print("SHA256:", digest)
    print("PASS: ADM1 dataset verified")
    print("PASS: Boundary manifest generated")


if __name__ == "__main__":
    main()
