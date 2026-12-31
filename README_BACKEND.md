## Avani AI Farm Backend

This backend powers the Avani frontend with endpoints for Sentinel-3 NDVI analysis, single/band image analysis via Python, and a chatbot proxy. It also provides Swagger docs.

### Requirements

- Node.js 18+
- Python 3.9+ available as `python` (or set `PYTHON` env var)
  - For Sentinel‑2 via Sentinel Hub: `pip install -r requirements_sentinel2.txt`

### Install

```bash
npm install
```

### Run locally

```bash
# Start API on http://127.0.0.1:5001
npm run server

# In another terminal, start Vite dev server (frontend)
npm run dev
```

The frontend is configured (Vite proxy) to forward `/api/*` to the backend. Docs at `http://127.0.0.1:5001/docs` and raw spec at `/openapi.json`.

### Environment variables

- `PORT` (default: 5001)
- `CORS_ORIGIN` (csv). Default allows `http://localhost:8082,http://127.0.0.1:8082`.
- `PYTHON` (path to Python if not `python`)
- `HF_API_KEY` (optional for real chatbot responses)
- `HF_MODEL` (default `google/gemma-2b-it`)
- Sentinel Hub (for `/s2/ndvi`):
  - `SH_CLIENT_ID`
  - `SH_CLIENT_SECRET`

Example on Windows PowerShell:

```powershell
$env:PORT=5001; $env:CORS_ORIGIN="http://localhost:8082"; npm run server
```

### Endpoints

- `GET /health` → `{ ok: true }`
- `POST /sentinel3/analyze` → body: `{ coordinates, startDate, endDate }` → NDVI stats and image
- `GET /sentinel3/result` → last analysis result
- `POST /analyze` (multipart) → upload `image` or `nir`+`red`+`green`
- `POST /chat` → `{ messages: [{role, content}] }` → `{ reply }`
- `POST /s2/ndvi` → body: `{ coordinates, startDate, endDate }` (Sentinel‑2 via Sentinel Hub)

See Swagger at `/docs` or `openapi.json` for full details.

### Frontend integration

- Vite dev proxy in `vite.config.ts` rewrites `/api/*` → backend.
- Example calls:

```ts
// Chat
await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }) });

// Sentinel-3
await fetch('/api/sentinel3/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ coordinates, startDate, endDate }) });
```

```ts
// Sentinel-2 (Sentinel Hub)
await fetch('/api/s2/ndvi', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ coordinates, startDate, endDate })
});
```

### Production

- Set `CORS_ORIGIN` to your frontend origin(s).
- Run `node server.cjs` behind a process manager (PM2, systemd) or use Docker.
 - Ensure system packages for `rasterio` are installed if needed (GDAL). On Windows, prefer prebuilt wheels.


