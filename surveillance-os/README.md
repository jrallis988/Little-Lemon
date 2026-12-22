# SurveillanceOS Console

Interactive dark-mode prototype for SurveillanceOS — an immutable, offline-first embedded Linux appliance OS for retail edge-AI vision nodes.

## Run

```bash
cd surveillance-os
npm install
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173).

All camera overlays, SQLite ledger rows, WebSocket payloads, and the WAN-outage simulation run entirely in the browser. No external APIs are called.

## Profiles

- **Swift Scan** — grocery self-checkout kiosk
- **Clear Lane** — staffed POS register
