# MausamMitra | मौसम मित्र

**An India-focused weather exploration and journey intelligence platform, with FrostRoute as its winter-visibility research module.**

MausamMitra brings route-level weather exploration, location-specific forecasts, and reproducible historical weather research into one application. Its consumer-facing tools use external forecast and routing services; its research workspace examines low-visibility conditions using historical NOAA station observations and machine-learning experiments.

> **Project status:** Working local research prototype. AWS deployment and public production verification are pending. Weather forecasts, route durations, and experimental model outputs are informational; they are not navigation or travel-safety assessments.

## Contents

- [Application screenshots](#application-screenshots)
- [Why MausamMitra?](#why-mausammitra)
- [Product modules](#product-modules)
- [System architecture](#system-architecture)
- [FrostRoute research](#frostroute-research)
- [Technology stack](#technology-stack)
- [Data sources and APIs](#data-sources-and-apis)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Research reproducibility](#research-reproducibility)
- [Testing and verification](#testing-and-verification)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Documentation and acknowledgments](#documentation-and-acknowledgments)

## Application screenshots

Captured from the working local prototype. Forecast values and journey estimates are examples from the capture session, not current conditions.

![MausamMitra homepage](docs/screenshots/mausammitra-home.webp)

| Journey Planner | Weather Explorer |
| --- | --- |
| [![Sampled route weather map](docs/screenshots/journey-map.webp)](docs/screenshots/journey-map.webp) | [![Location forecast dashboard](docs/screenshots/weather-explorer.webp)](docs/screenshots/weather-explorer.webp) |

*Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright); routing via OSRM.*

### FrostRoute research workspace

![FrostRoute unified fifteen-station research overview](docs/screenshots/frostroute-overview.webp)

[Explore the complete application screenshot gallery](docs/SHOWCASE.md) — consumer workflows, research data, model benchmarks, experimental spatial analysis, and scenario comparisons.

## Why MausamMitra?

A weather forecast for one city does not describe the variation in conditions across an entire road journey. Historical weather research also answers a different question from a live forecast: which patterns appear in observed weather records, and how well can a model estimate visibility on held-out observations?

MausamMitra connects these use cases without treating them as interchangeable. The application offers interactive consumer weather tools and a separate, explicitly experimental research environment for examining winter visibility, station coverage, machine-learning performance, and scientific limitations.

## Product modules

| Module | Responsibility |
| --- | --- |
| Journey Planner | Explore alternative road routes across India and inspect sampled weather conditions at estimated arrival times. |
| Weather Explorer | Explore forecasts and weather trends for selected locations. |
| FrostRoute | Investigate historical winter visibility, experimental models, and station-level research results. |

### Journey Planner

- India-wide public-location search, origin/destination selection, and departure-time inputs in IST.
- OSRM route alternatives, estimated journey duration, distance, and arrival time.
- Forecast samples along selected routes, subject to provider availability.
- Interactive map, route comparison, weather timeline, and weather trend charts.
- Synchronized sample selection between the map, timeline, and charts.
- Temperature, visibility, precipitation chance, wind speed, gusts, and humidity when available.

Journey Planner uses external forecast data; it does not use the FrostRoute experimental model to declare a route safe or unsafe.

### Weather Explorer

- Location search and selection across India.
- Location-specific weather forecasts and interactive weather trends.
- Forecast-source and availability information rather than invented measurements where data are unavailable.

### FrostRoute — Winter Weather Intelligence

FrostRoute is the research component of MausamMitra, not a separate consumer brand. It uses the historical 15-station dataset and the expanded machine-learning experiments described below.

| Research workspace | Purpose |
| --- | --- |
| Overview | Verified research coverage, model experiment context, and system status. |
| Winter Intelligence | Regional and city/station exploration, observed low-visibility frequencies, and model comparisons. |
| Spatial Workspace | Experimental route sampling, weather alignment, visibility profiles, and model disagreement. |
| Scenario Comparison | Compare experimental results across two or three reference times. |
| ML Laboratory | Regression and classification evaluation, calibration/reliability analysis, city metrics, and a prediction playground. |
| Data Explorer | Historical data coverage, sampling imbalance, quality-flag audits, features, and exploratory figures. |
| Methodology | Data handling, experimental pipeline, attribution, and scientific limitations. |

The original five-station experiment is retained as a historical baseline. The combined 15-station experiment is the primary research scope.

## System architecture

```mermaid
flowchart TD
    U[User] --> UI[React + TypeScript frontend]
    UI --> JP[Journey Planner]
    UI --> WE[Weather Explorer]
    UI --> FR[FrostRoute research workspace]
    JP --> API[FastAPI backend]
    WE --> API
    FR --> API
    API --> R[OSRM routing]
    API --> W[Open-Meteo forecasts]
    API --> G[Geocoding and locality resolution]
    FR --> S[Generated research snapshots and figures]
    API --> I[Experimental ML inference]
    N[NOAA Global Hourly observations] --> P[Acquisition, quality control and feature engineering]
    P --> T[Chronological training and evaluation]
    T --> I
    T --> S
```

The application separates online routing and forecast requests from offline historical model training and evaluation. Generated research reports support the frontend's historical views independently from live backend availability. The model API uses the expanded experiment's selected artifacts; archived baseline artifacts remain available for comparison.

## FrostRoute research

### Research question

How effectively can meteorological and spatiotemporal features estimate observed visibility and identify observations below 1,000 metres across the selected Indian weather stations?

### Dataset at a glance

| Measure | Verified value |
| --- | ---: |
| NOAA station-year files audited | 75 |
| Raw observations | 663,550 |
| Cleaned observations | 575,653 |
| Stations | 15 |
| States and union territories represented | 7 |
| Cleaned observations below 1,000 m | 30,074 |
| Missing values after preprocessing | 0 |
| Duplicate station-timestamp pairs after preprocessing | 0 |
| Cleaned dataset columns | 18 |
| Model input features | 11 |
| Observation period | 2021-01-01 to 2025-08-24 |

The low-visibility observation rate is 5.22% of retained records. It is a sample frequency, not a city-wide fog rate, population exposure measure, or travel-risk probability. The 2025 records are incomplete through August 24.

### Geographic coverage

| State or UT | Station locations |
| --- | --- |
| Punjab | Amritsar, Ludhiana, Patiala |
| Haryana | Ambala, Hisar |
| Chandigarh | Chandigarh |
| Delhi | Delhi |
| Uttar Pradesh | Agra, Kanpur, Lucknow, Gorakhpur, Varanasi |
| Bihar | Patna, Gaya |
| Assam | Guwahati |

Each location corresponds to a selected weather station. Reporting frequency varies substantially between stations, so observation volume is not equivalent to geographic coverage or event severity.

### Data science pipeline

```mermaid
flowchart LR
    A[NOAA ISD / Global Hourly] --> B[Decode and audit source fields]
    B --> C[Quality filtering and physical bounds]
    C --> D[Station-timestamp deduplication]
    D --> E[Derive meteorological and cyclical features]
    E --> F[Chronological partitioning]
    F --> G[Train and validate models]
    G --> H[Independent temporal test]
    H --> J[Reports, plots and research snapshots]
```

Preprocessing selects quality-flag-1 measurements, excludes missing sentinels, applies physical bounds, and prioritizes valid FM-15 reports when duplicate station timestamps occur. Raw records are retained separately. Pressure is audited but excluded from the model feature list; its observed quality-flag-1 availability was 24.73%.

The 11 feature inputs are:

| Group | Features |
| --- | --- |
| Geospatial | `latitude`, `longitude` |
| Meteorological | `temperature_c`, `dew_point_c`, `wind_speed_ms` |
| Derived | `relative_humidity`, `dew_point_depression` |
| Cyclical time | `hour_sin`, `hour_cos`, `month_sin`, `month_cos` |

Local time features use Asia/Kolkata, and year partitions use UTC observation timestamps. The regression target is visibility in metres; the dedicated classification target is observed visibility below 1,000 metres.

### Chronological evaluation protocol

| Partition | Period | Observations |
| --- | --- | ---: |
| Training | 2021–2023 | 374,799 |
| Validation | 2024 | 121,987 |
| Independent temporal test | 2025 through August 24 | 78,867 |
| January–February test subset | January–February 2025 | 19,103 |

The January–February subset is contained within the 2025 test period, not an additional independent dataset. Model selection uses 2024 validation MAE. The subsequent 2025 evaluation measures temporal performance on the selected station network; it does not establish generalization to unseen cities or live forecast inputs.

### Regression experiments

All four regression models were benchmarked on the same expanded chronological partitions.

| Regressor | 2024 validation MAE (m) | Partial-2025 test MAE (m) | Test RMSE (m) | Test R² |
| --- | ---: | ---: | ---: | ---: |
| Dummy | 1,231.35 | 1,163.44 | 1,413.58 | -0.1146 |
| Linear Regression | 837.07 | 786.14 | 987.75 | 0.4558 |
| Random Forest | 645.10 | 616.05 | 798.62 | 0.6443 |
| **Histogram Gradient Boosting (selected)** | **643.74** | 616.67 | **787.41** | **0.6542** |

Histogram Gradient Boosting was selected by minimum validation MAE before evaluating the independent temporal test. Random Forest has a marginally lower test MAE; the selected model is not changed retrospectively on that basis.

### Dedicated low-visibility classifier

A separate trained classifier produces an experimental score for the below-1,000-metre target. Reported results use the recorded decision threshold of 0.10.

| Metric | Original 5-station model | Expanded 15-station model |
| --- | ---: | ---: |
| Precision | 0.4528 | 0.5243 |
| Recall | 0.9317 | 0.8977 |
| F1 | 0.6094 | 0.6619 |
| ROC-AUC | 0.9849 | 0.9866 |

Both models are evaluated on the same 78,867 partial-2025 observations from all 15 stations. The expanded model improves precision and F1 while reducing recall; this is a trade-off, not a uniform improvement. The scores must not be interpreted as calibrated accident probabilities or travel-risk probabilities.

### Effect of geographic training expansion

| Test cohort (partial 2025) | Original HGB MAE (m) | Expanded HGB MAE (m) |
| --- | ---: | ---: |
| All 15 stations | 716.69 | 616.67 |
| Original 5 stations | 659.34 | 660.85 |
| Additional 10 stations | 782.15 | 566.25 |

On the same pooled test observations, expanded training reduced HGB MAE by approximately 14%. Performance on the original five-station cohort changed very little; the largest improvement appears in the additional cohort. Unequal reporting makes these pooled statistics sensitive to station composition.

Per-city evaluation reveals important weaknesses, including low classifier recall at Guwahati and small positive-case counts at Kanpur. The research interface exposes station-level results rather than relying solely on national or aggregate claims.

## Technology stack

| Layer | Implemented technologies |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Navigation and query state | React Router, TanStack Query |
| Maps and visualizations | Leaflet, React Leaflet, Recharts, Lucide |
| Backend | Python, FastAPI, Pydantic, Uvicorn |
| Data processing | pandas, NumPy |
| Machine learning | scikit-learn, joblib |
| Exploratory analysis | Matplotlib, Seaborn |
| Geospatial processing | Shapely, map/routing and locality data |
| Testing | pytest, Vitest, React Testing Library |
| Version control | Git |
| Cloud infrastructure | AWS planned; not deployed at the time of local verification |

Exact dependency declarations are maintained in `requirements.txt`, `frontend/package.json`, and the frontend lockfile. No database or cloud service is presented here as implemented unless supported by the repository evidence.

## Data sources and APIs

| Source | Role |
| --- | --- |
| NOAA NCEI Global Hourly / ISD | Historical station observations used for research and model evaluation. |
| NOAA ISD station history | Station identifiers and geographic metadata. |
| Open-Meteo | Weather forecast inputs for consumer exploration and experimental forecast-aligned requests. |
| OpenStreetMap / Nominatim | Public-location geocoding and map context. |
| OSRM | Road route alternatives, geometry, distance, and estimated duration. |
| GeoNames and India administrative boundaries | Locality and administrative geographic context. |

### Backend interface

The backend exposes health and model metadata, geocoding, weather forecasts, journey planning, experimental predictions, spatial analysis, and scenario comparison. Verified example paths are `/health`, `/api/v1/model/info`, `/api/v1/journey/plan`, and `/openapi.json`.

The live OpenAPI schema is the authoritative reference for full endpoint paths, request schemas, and responses. The repository also contains `docs/openapi.json`, an existing schema snapshot that may need regeneration when endpoints change.

## Repository structure

The repository retains its historical directory name `FrostRoute`, while the user-facing platform is MausamMitra.

```text
FrostRoute/
├── backend/                 # FastAPI application and API routers
├── frontend/                # React/TypeScript consumer and research UI
│   ├── public/               # Static assets and research figures
│   ├── scripts/              # Frontend report generation helpers
│   └── src/
│       ├── api/              # API client contracts and validation
│       ├── components/       # Maps, charts, controls, layouts and research UI
│       ├── config/           # Environment and research configuration
│       ├── data/             # Generated research snapshots and methodology
│       ├── lib/              # Shared utilities
│       ├── pages/            # Consumer and research routes
│       └── test/             # Frontend automated tests
├── ml/
│   ├── preprocessing/        # ML preprocessing package
│   ├── training/             # Model training and comparison experiments
│   ├── evaluation/           # Historical evaluation and reporting
│   ├── inference/            # Selected models and runtime prediction logic
│   └── models/               # Original experiment artifacts (local/where present)
├── data/                    # Source metadata and local dataset workspace
├── reports/                 # Research manifests, metrics and comparison reports
├── scripts/                 # Acquisition, preprocessing, EDA and snapshots
├── docs/                    # Dataset report, data dictionary and API snapshot
├── tests/                   # Backend regression and API tests
├── infrastructure/aws/      # Reserved for AWS deployment configuration
├── requirements.txt         # Python dependency declarations
└── README.md
```

Generated expansion datasets and trained artifacts under `data/winter_expansion/` are local and ignored by Git. Reports and generated frontend snapshots are separate from these large artifacts.

## Getting started

### Prerequisites

- Python 3.12, as used in the verified local environment.
- Node.js and npm compatible with the frontend's package requirements.
- Git and network access to configured external weather, routing, geocoding and map providers.
- The expected local research datasets and model artifacts for experimental inference.

### 1. Install dependencies

From the repository root:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt

cd frontend
npm ci
cd ..
```

The existing local environment was tested. A clean-environment dependency installation and complete fresh-clone reproduction have not yet been independently verified.

### 2. Configure the frontend

Use `frontend/.env.example` as the configuration template; preserve an existing local `.env` rather than overwriting it.

```bash
cd frontend
cp -n .env.example .env
cd ..
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL for the frontend. |
| `VITE_API_TIMEOUT_MS` | General request timeout. |
| `VITE_ANALYSIS_TIMEOUT_MS` | Analysis request timeout. |

Ensure the configured base URL matches the running backend and the frontend origin is allowed by its CORS configuration. Keep credentials and private configuration out of version control.

### 3. Start the backend

From the repository root, in the configured Python environment:

```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Expected local schema URL: `http://127.0.0.1:8000/openapi.json`. The `/health` endpoint provides runtime health information. The model metadata endpoint can be used to inspect the selected experiment; model availability must be verified separately from HTTP server availability.

### 4. Start the frontend

In a second terminal:

```bash
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open `http://127.0.0.1:5173/` in your browser. The consumer routes include `/journey-planner` and `/weather-explorer`; FrostRoute begins at `/research`.

## Research reproducibility

The [dataset report](docs/DATASET_REPORT.md) and [data dictionary](docs/DATA_DICTIONARY.md) describe source provenance, quality rules, the station network, partitions, features and reproducibility requirements.

The original five-station dataset and fitted baseline artifacts are prerequisites for the expanded experiment. The existing baseline acquisition, preprocessing, training and evaluation scripts are retained in `scripts/` and `ml/`. Do not overwrite the original model artifacts with the expanded experiment. Use only trusted project-generated joblib artifacts.

### Expansion data preparation

Run from the repository root with the existing Python environment and original station data available:

```bash
python -m runpy scripts.download_winter_expansion --years 2021 2022 2023 2024 2025
python -m runpy scripts.preprocess_winter_expansion
python -m runpy scripts.prepare_winter_expansion
```

These scripts acquire the ten additional station cohorts and combine their cleaned records with the original five-station data. The research experiment corresponds to the recorded partial-2025 dataset; future NOAA downloads may contain additional records, so verify coverage and hashes before comparing regenerated results with archived metrics.

### Expanded model training and evaluation

With the combined dataset and original model artifacts present:

```bash
python ml/training/train_winter_expansion.py
python ml/evaluation/evaluate_winter_expansion.py
python ml/training/benchmark_winter_regressors.py
python ml/evaluation/evaluate_winter_regressors.py
```

The expanded artifacts are written separately under `data/winter_expansion/models/`. The recorded experiment uses 2021–2023 training data, 2024 validation data and partial-2025 test data; the test period must not be used for hyperparameter selection or model selection.

### Research manifests, EDA and frontend snapshots

After the necessary datasets and evaluation reports exist:

```bash
python -m runpy scripts.generate_winter_research_manifest
python -m runpy scripts.eda_winter_expansion
python -m runpy scripts.generate_winter_expansion_snapshot
python -m runpy scripts.generate_winter_regression_snapshot
```

Key evidence files:

- [Combined dataset manifest](reports/winter_expansion/combined_dataset_manifest.json)
- [Research manifest](reports/winter_expansion/research_manifest.json)
- [Model selection](reports/winter_expansion/regression_model_selection.json)
- [Regression validation benchmark](reports/winter_expansion/regression_validation_benchmark.csv)
- [Regression test benchmark](reports/winter_expansion/regression_test_benchmark.csv)
- [Comparative test metrics](reports/winter_expansion/comparison_test_metrics.csv)
- [Expanded per-city metrics](reports/winter_expansion/expanded_test_metrics_by_city.csv)

The documented combined cleaned dataset SHA-256 is:

```text
b0bf34fb2e1c1e8056b287543f40bdabadb233e063d8a514b574a24f5984402b
```

## Testing and verification

| Check | Latest reported local result |
| --- | --- |
| Backend pytest suite | 174 passing tests |
| Frontend Vitest suite | 209 passing tests |
| Total automated tests | 383 passing tests |
| TypeScript typecheck | Passed |
| Vite production build | Passed |
| Git whitespace verification | Passed |

The verification covers research navigation, expanded data and model presentation, API and route-distance validation, journey map/timeline/chart synchronization, and responsive table behavior. The responsive audit inspected narrow/mobile and desktop viewport sizes; dense research tables retain horizontal scrolling rather than dropping data columns. An exact 320 px post-fix map-popup visual check could not be completed conclusively; its behavior has automated regression coverage.

Run the local checks from the root:

```bash
python -m pytest -q

cd frontend
npm run typecheck
npm test
npm run build
cd ..

git diff --check
```

These are previously reported local results, not a claim that CI, a new checkout, or an AWS-hosted system has been verified.

## Limitations

- The historical station network is not a representative sample of every Indian city, road or weather regime.
- Unequal observation frequency affects pooled metrics; station-wise observations and denominators must accompany local comparisons.
- The 2025 test period is partial and uses the existing station network. It is an independent temporal evaluation, not spatial holdout validation.
- Retrospective visibility estimates have not been validated on live forecast inputs or roadside observations. Correlations do not establish causal mechanisms.
- Classifier scores and threshold flags are experimental, not calibrated accident or travel-risk probabilities. Absence of a flag does not establish safe travel.
- Forecasts depend on external providers; missing samples, time horizons, approximate locality resolution, and unavailable route alternatives are possible.
- Research spatial/scenario requests retain their experimental route limits, including a 600 km road-distance cap and bounded sample budgets. A geodesic pre-check does not guarantee an acceptable OSRM road distance. These constraints are separate from the nationwide consumer Journey Planner.
- Route durations and sample arrival times are estimates, not real-time traffic guarantees or recommended departure times.

## Roadmap

| Item | Status |
| --- | --- |
| Consumer journey and weather exploration | Implemented locally |
| Combined India winter-visibility experiment | Implemented and historically evaluated |
| Historical data/report integration and responsive research UI | Implemented locally |
| AWS infrastructure and public deployment | Planned |
| Production end-to-end verification on public URLs | Pending |
| Research question assistant/chatbot | Deferred to a future version |
| International study expansion | Future research only |
| Broader spatial, forecast-input and road-level validation | Future research |

The current scope remains India-focused. New geographic claims or operational deployment should be supported by corresponding data and evaluation rather than inferred from the existing station envelope.

## Documentation and acknowledgments

- [Historical Weather Dataset Report](docs/DATASET_REPORT.md)
- [Historical Weather Data Dictionary](docs/DATA_DICTIONARY.md)
- [OpenAPI snapshot](docs/openapi.json)
- [Winter expansion research reports](reports/winter_expansion/)

Historical data are sourced from [NOAA NCEI Global Hourly](https://www.ncei.noaa.gov/data/global-hourly/access/) and interpreted using the [NOAA ISD format documentation](https://www.ncei.noaa.gov/pub/data/noaa/isd-format-document.pdf). The application also uses the weather, geographic and routing sources listed above; acknowledge provider attribution and applicable terms when publishing or deploying the project.

MausamMitra and FrostRoute are experimental engineering and research work. They should be evaluated by their documented functionality, reproducibility, measured results, and limitations rather than by unsupported claims of operational forecasting or road safety.
