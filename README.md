# AVANI — AI-Powered Smart Agriculture Platform

AVANI is a full-stack precision agriculture web application combining satellite NDVI analysis (Sentinel-2 & Sentinel-3), crop image diagnostics, weather monitoring, IoT sensor views, agricultural advisory, and an AI assistant.

## Features

- **Crop Scanner (`/crop-scanner`)**: Upload crop or multispectral band imagery (`nir`, `red`, `green`) for automated health analysis, plus interactive map polygon selection for Sentinel-2 and Sentinel-3 NDVI processing.
- **Weather & Sensors (`/weather`, `/sensors`)**: Local weather insights and field sensor monitoring.
- **Advisory, Community & Expert (`/advisory`, `/community`, `/expert`)**: Farming recommendations, community discussions, and expert consultation pages.
- **Dashboard, Profile & Admin (`/dashboard`, `/profile`, `/admin`)**: Role-protected user and admin views powered by Supabase authentication.
- **AI Chatbot**: Built-in agricultural assistant available across the application.
- **Backend API & Swagger Docs**: Express server (`server.cjs`) orchestrating Python image/NDVI processors with interactive API documentation at `/docs`.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Recharts, Google Maps (`@react-google-maps/api`), Supabase (`@supabase/supabase-js`)
- **Backend**: Node.js, Express 5, Multer, Swagger UI
- **Processing**: Python 3.9+ (`image_processor.py`, `s2_ndvi_processor.py`, `sentinel3_ndvi_processor.py`)

## Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.9+ (available as `python`, or set `PYTHON` env var)

## Getting Started

1. **Clone the repository**
   ```sh
   git clone https://github.com/Shreeyacodes/AVANI.git
   cd AVANI
   ```

2. **Install Node.js dependencies**
   ```sh
   npm install
   ```

3. **Install Python dependencies** (for satellite NDVI processing)
   ```sh
   pip install -r requirements_sentinel2.txt
   pip install -r requirements_sentinel3.txt
   ```

4. **Configure environment variables**
   Create a `.env` or `.env.local` file as needed:
   - `VITE_GOOGLE_MAPS_API_KEY` — Google Maps API key for map selection
   - `PORT` — Backend API port (default: `5001`)
   - `CORS_ORIGIN` — Allowed frontend origins (default: `http://localhost:8082,http://127.0.0.1:8082`)
   - `HF_API_KEY` / `HF_MODEL` — Optional Hugging Face API key & model for `/chat`
   - `SH_CLIENT_ID` / `SH_CLIENT_SECRET` — Sentinel Hub credentials for `/s2/ndvi`

5. **Run the backend and frontend**
   In one terminal, start the backend API (`http://127.0.0.1:5001`):
   ```sh
   npm run server
   ```
   In another terminal, start the Vite dev server (`http://localhost:8082`):
   ```sh
   npm run dev
   ```

   Vite proxies `/api/*` requests to `http://127.0.0.1:5001`. Swagger API docs are available at `http://127.0.0.1:5001/docs`.

## Available Scripts

- `npm run dev` — Start Vite development server on port `8082`
- `npm run build` — Build production frontend bundle
- `npm run preview` — Preview production build locally
- `npm run lint` — Run ESLint
- `npm run server` — Start Express backend server (`server.cjs`) on port `5001`

## Additional Documentation

- [Backend & API Guide](README_BACKEND.md)
- [Google Maps Setup](README_GOOGLE_MAPS.md)
- [Sentinel-3 NDVI Setup](README_sentinel3_ndvi.md)

## License

See [LICENSE](LICENSE) for details.
