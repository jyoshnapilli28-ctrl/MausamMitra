# MausamMitra — Application showcase

[Return to project README](../README.md)

These screenshots were captured from the local working prototype on 20 December 2026. Forecast values and simulated journey estimates are examples from that session, not current conditions. FrostRoute's model outputs are experimental and have not been validated against forecast inputs or road-level observations. No displayed output constitutes a travel-safety assessment.

## MausamMitra — consumer experience

### Home

Platform landing page and entry points for journey planning and local weather.

[![Home](screenshots/mausammitra-home.webp)](screenshots/mausammitra-home.webp)

### Journey Planner guide

Interactive five-step walkthrough of the journey experience.

[![Journey Planner guide](screenshots/home-journey-guide.webp)](screenshots/home-journey-guide.webp)

### Weather Explorer guide

Interactive four-step walkthrough for location forecasts.

[![Weather Explorer guide](screenshots/home-weather-guide.webp)](screenshots/home-weather-guide.webp)

### Research guide

Five-step introduction to the FrostRoute research workflow.

[![Research guide](screenshots/home-research-guide.webp)](screenshots/home-research-guide.webp)

### Journey setup

Example public locations selected in Andhra Pradesh.

[![Journey setup](screenshots/journey-planner.webp)](screenshots/journey-planner.webp)

### Route summary

OSRM route distance, estimated journey time, and sample count.

[![Route summary](screenshots/journey-route-summary.webp)](screenshots/journey-route-summary.webp)

### Route weather map

Sampled forecast locations along the example route. Map data © OpenStreetMap contributors; routing via OSRM.

[![Route weather map](screenshots/journey-map.webp)](screenshots/journey-map.webp)

### Route weather trends

Sample summaries and interactive weather-variable selection.

[![Route weather trends](screenshots/journey-weather-trends.webp)](screenshots/journey-weather-trends.webp)

### Weather Explorer search

Location selection for the Mumbai forecast example.

[![Weather Explorer search](screenshots/weather-search.webp)](screenshots/weather-search.webp)

### Local forecast

Retrieved hourly forecast and primary weather indicators; timestamp shown in IST.

[![Local forecast](screenshots/weather-explorer.webp)](screenshots/weather-explorer.webp)

### Detailed conditions

Additional hourly forecast parameters.

[![Detailed conditions](screenshots/weather-details.webp)](screenshots/weather-details.webp)

### Seven-day forecast

Daily temperature ranges and maximum hourly precipitation probability.

[![Seven-day forecast](screenshots/weather-seven-day.webp)](screenshots/weather-seven-day.webp)

### Hourly trends

Selectable weather variables and forecast time windows.

[![Hourly trends](screenshots/weather-hourly-trends.webp)](screenshots/weather-hourly-trends.webp)

## FrostRoute — research and experimental workspace

### Unified research overview

15-station historical experiment, cleaned observations, and chronological partitions.

[![Unified research overview](screenshots/frostroute-overview.webp)](screenshots/frostroute-overview.webp)

### Research prototype and system status

Research scope, archived five-city benchmark, and subsystem status controls.

[![Research prototype and system status](screenshots/frostroute-system-status.webp)](screenshots/frostroute-system-status.webp)

### Winter Intelligence

Coverage across 15 stations and seven research regions.

[![Winter Intelligence](screenshots/winter-intelligence.webp)](screenshots/winter-intelligence.webp)

### Observed low-visibility frequency

Station-level counts and observation rates, not city-wide prevalence.

[![Observed low-visibility frequency](screenshots/winter-station-rates.webp)](screenshots/winter-station-rates.webp)

### Data Explorer

Raw and cleaned observation counts for the unevenly represented 15 stations.

[![Data Explorer](screenshots/data-explorer.webp)](screenshots/data-explorer.webp)

### Regression benchmark

Four regressors evaluated on the partial-2025 historical test, with model choice based on 2024 validation.

[![Regression benchmark](screenshots/ml-laboratory.webp)](screenshots/ml-laboratory.webp)

### Experimental inference playground

Synthetic meteorological inputs and model output; not a calibrated travel-risk score.

[![Experimental inference playground](screenshots/ml-inference-playground.webp)](screenshots/ml-inference-playground.webp)

### Methodology and transparency

Local prototype architecture, external providers, and experimental ML artifacts.

[![Methodology and transparency](screenshots/methodology.webp)](screenshots/methodology.webp)

### Spatial Workspace

Example Delhi–Agra route geometry and experimental sample flags. Map data © OpenStreetMap contributors; routing via OSRM. Flags are not safety assessments.

[![Spatial Workspace](screenshots/spatial-workspace.webp)](screenshots/spatial-workspace.webp)

### Spatial sample table

Provider visibility and experimental model estimates displayed separately, with scrollable columns.

[![Spatial sample table](screenshots/spatial-sample-table.webp)](screenshots/spatial-sample-table.webp)

### Scenario inputs and coverage

Two reference times, sampling interval, and successful sample evaluation counts.

[![Scenario inputs and coverage](screenshots/scenario-configuration.webp)](screenshots/scenario-configuration.webp)

### Scenario comparison

Separate provider and experimental ML visibility summaries for two reference times; no recommended departure time.

[![Scenario comparison](screenshots/scenario-comparison.webp)](screenshots/scenario-comparison.webp)

## Attribution

Forecasts: Open-Meteo. Route geometry and travel estimates: OSRM. Map data and geocoding: [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and Nominatim. Historical observations: NOAA NCEI Global Hourly. See the [dataset report](DATASET_REPORT.md) and [data dictionary](DATA_DICTIONARY.md) for research provenance and limitations.
