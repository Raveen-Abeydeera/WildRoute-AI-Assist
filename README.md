# WildRoute AI Assist

A community-verified, retrieval-augmented Progressive Web Application (PWA) for reducing Human–Elephant Conflict (HEC) risk for road users in Sri Lanka.

- **Repository:** https://github.com/Raveen-Abeydeera/WildRoute-AI-Assist.git
- **Frontend (Vercel):** https://wildroute-pwa-raveen-abeydeeras-projects.vercel.app
- **Backend API (Render):** https://wildroute-pwa.onrender.com

> **Advisory Disclaimer:** WildRoute AI Assist is an advisory safety tool and not an official warning system. In an emergency, contact the Sri Lanka Department of Wildlife Conservation (DWC) 24/7 hotline on **1992**.

---

## Architecture & Tech Stack

| Service | Technology | Responsibility |
| :--- | :--- | :--- |
| **Frontend (`client/`)** | React 19 (Vite PWA), Tailwind CSS, Leaflet.js / OpenStreetMap | Interactive sighting map, Drive Mode radar, sighting form, moderator dashboard, AI Assist chat popup, offline service worker |
| **Map & Data API (`server/`)** | Node.js, Express 5, **PostgreSQL + PostGIS** (`pg`, hosted on **Neon.tech**), JWT, Cloudinary | User auth & role management, PostGIS GeoJSON sightings, anti-poaching coordinate generalization (~500m grid) & 4-hour expiry, moderator verification audit logs, `/api/chat` proxy & ingestion hook |
| **AI Brain (`ai-service/` — Sprint 2)** | Python FastAPI, DistilBERT intent/entity model, **ChromaDB**, Ollama (**Llama 3**) | Query intent/entity extraction, RAG retrieval over DS1 research corpus + verified sightings, grounded answer generation |
| **Live Ingestion Worker (Sprint 2)** | Python worker triggered on moderator verify | Embeds newly verified sightings into ChromaDB immediately |

---

## Quick Start (Local Development)

### 1. Start PostgreSQL + PostGIS & ChromaDB via Docker
```bash
docker compose up -d
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Set DATABASE_URL (Neon.tech or local Docker PostGIS), JWT_SECRET, Cloudinary keys
npm run db:init
npm run dev
```

### 3. Frontend Setup (`client/`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

---

## Cloud Deployment (Vercel + Render + Neon.tech)

No custom `.app` domain is required.

1. **Neon.tech (PostgreSQL + PostGIS):**
   - Create a free Neon project and copy your pooled connection string (`DATABASE_URL=postgresql://...?sslmode=require`).
   - Run `CREATE EXTENSION IF NOT EXISTS postgis;` once in the Neon SQL editor (the server also runs `server/db/schema.sql` automatically on boot).
2. **Render (`wildroute-pwa.onrender.com`):**
   - **Remove** `MONGO_URI`.
   - **Add** `DATABASE_URL` (your Neon connection string) and `FRONTEND_URL=https://wildroute-pwa-raveen-abeydeeras-projects.vercel.app`.
   - Keep `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
   - Verify after deploy: `GET https://wildroute-pwa.onrender.com/api/health`
3. **Vercel (`wildroute-pwa-raveen-abeydeeras-projects.vercel.app`):**
   - Remove the expiring `wildroute.app` custom domain under **Settings → Domains** so Vercel serves directly on `*.vercel.app`.
   - Set environment variable `VITE_API_URL=https://wildroute-pwa.onrender.com`.

---

## Folder Structure

```text
WildRoute AI Assist/
├── client/                  # React Vite PWA (Leaflet, Drive Mode, AI Assist overlay)
│   ├── src/config/api.js    # Centralized Render API URL
│   ├── vercel.json          # SPA client-side routing rewrite
│   └── vite.config.js       # Vite & PWA service worker config
├── server/                  # Express + PostgreSQL/PostGIS API
│   ├── db/
│   │   ├── schema.sql       # PostGIS tables, spatial indexes & anti-poaching grid
│   │   ├── pool.js          # Neon/local pg connection pool
│   │   ├── initDb.js        # Auto schema bootstrap
│   │   └── formatters.js    # JSON/GeoJSON response formatters
│   ├── middleware/          # Optional/required JWT & moderator guards
│   ├── routes/              # auth, sightings, users, risk-zones, chat
│   ├── services/            # Live RAG ingestion webhook hook
│   └── index.js             # Express entry point with Vercel CORS allowlist
└── docker-compose.yml       # Local PostGIS 16 + ChromaDB services
```

## Author
**Raveen Sandinu Abeydeera** (`st20315281` / `CL/BSCSD/35/60`) — BSc (Hons) Software Engineering Final Year Project (CIS 6035).
