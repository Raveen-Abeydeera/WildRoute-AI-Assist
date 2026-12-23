-- WildRoute AI Assist — PostgreSQL + PostGIS Schema
-- Compatible with Neon.tech (PostgreSQL 16+ with PostGIS) and local PostGIS Docker

CREATE SCHEMA IF NOT EXISTS public;
SET search_path TO public;

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;

-- 1. Users & Moderators / Rangers
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user'
    CHECK (role IN ('user', 'ranger', 'moderator', 'admin')),
  department_id TEXT,
  assigned_zone TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  points INTEGER NOT NULL DEFAULT 0,
  badges TEXT[] NOT NULL DEFAULT '{}',
  reports_count INTEGER NOT NULL DEFAULT 0,
  preferences JSONB NOT NULL DEFAULT '{"pushNotifications":true,"proximityAlerts":true,"mapLayer":"default"}'::jsonb,
  address TEXT NOT NULL DEFAULT '',
  profile_image TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Elephant Sightings (PostGIS exact + generalized public point for anti-poaching)
CREATE TABLE IF NOT EXISTS sightings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  location GEOMETRY(Point, 4326) NOT NULL,
  public_location GEOMETRY(Point, 4326) NOT NULL,
  area_name TEXT,
  description TEXT NOT NULL,
  behaviour TEXT NOT NULL DEFAULT 'crossing',
  herd_size INTEGER NOT NULL DEFAULT 1 CHECK (herd_size >= 1),
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'verified', 'rejected', 'resolved', 'merged')),
  verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  ingested_to_rag BOOLEAN NOT NULL DEFAULT FALSE,
  ingested_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '4 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Community Corroboration & Safe-Now Votes
CREATE TABLE IF NOT EXISTS sighting_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sighting_id UUID NOT NULL REFERENCES sightings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('confirm', 'safe')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (sighting_id, user_id, vote_type)
);

-- 4. Risk Zones / Corridors (PostGIS Polygons)
CREATE TABLE IF NOT EXISTS risk_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  geom GEOMETRY(Polygon, 4326) NOT NULL,
  risk_level TEXT NOT NULL DEFAULT 'High'
    CHECK (risk_level IN ('High', 'Moderate', 'Low', 'Seasonal')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Moderator Verification Audit Trail (supports RQ3 ingestion latency metrics)
CREATE TABLE IF NOT EXISTS verification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sighting_id UUID NOT NULL REFERENCES sightings(id) ON DELETE CASCADE,
  moderator_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('verified', 'rejected', 'merged', 'resolved')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Spatial & Operational Indexes
CREATE INDEX IF NOT EXISTS idx_sightings_location ON sightings USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_sightings_public_location ON sightings USING GIST (public_location);
CREATE INDEX IF NOT EXISTS idx_sightings_status_expires ON sightings (status, expires_at DESC);
CREATE INDEX IF NOT EXISTS idx_sightings_user_id ON sightings (user_id);
CREATE INDEX IF NOT EXISTS idx_sighting_votes_sighting_id ON sighting_votes (sighting_id);
CREATE INDEX IF NOT EXISTS idx_risk_zones_geom ON risk_zones USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_verification_logs_sighting_id ON verification_logs (sighting_id);
