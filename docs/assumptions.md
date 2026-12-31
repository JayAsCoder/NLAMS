# Prototype assumptions

- The prototype runs in **DEMO ENVIRONMENT** mode with seeded, fictional projects and clearly labelled mock integrations.
- No government land-record, ULPIN, cadastral, payment, SSO, or notification provider credentials were supplied. Service adapters are separated from the UI and report their true mock/unavailable status.
- The map is an interactive GeoJSON-style demo map. A production MapLibre provider can be substituted through the GIS adapter and `MAP_API_KEY` where required.
- Decision-support outputs are explainable prototype rules; they are not legal determinations or official government predictions.
- Browser local storage persists demo actions and allows Reset Demo Data to restore the presentation baseline.
