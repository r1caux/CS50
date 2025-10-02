-- schema.sql: Database schema for DiveScape app
-- Enables foreign key constraints and defines all tables and indexes
PRAGMA foreign_keys = ON;

-- Table: dive_sites
-- Stores individual dive sites for each destination
CREATE TABLE dive_sites (
  id              INTEGER PRIMARY KEY,
  destination_id  INTEGER NOT NULL, -- Foreign key to destinations
  name            TEXT NOT NULL,
  description     TEXT,
  latitude        REAL,             -- Latitude of site
  longitude       REAL,             -- Longitude of site
  depth_min       REAL,             -- Minimum depth
  depth_max       REAL,             -- Maximum depth
  visibility_min  REAL,             -- Minimum visibility
  visibility_max  REAL,             -- Maximum visibility
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  CHECK (latitude  IS NULL OR (latitude  BETWEEN -90  AND 90)),
  CHECK (longitude IS NULL OR (longitude BETWEEN -180 AND 180)),
  CHECK (depth_min      IS NULL OR depth_min      >= 0),
  CHECK (depth_max      IS NULL OR depth_max      >= 0),
  CHECK (visibility_min IS NULL OR visibility_min >= 0),
  CHECK (visibility_max IS NULL OR visibility_max >= 0),
  CHECK (depth_min      IS NULL OR depth_max      IS NULL OR depth_min      <= depth_max),
  CHECK (visibility_min IS NULL OR visibility_max IS NULL OR visibility_min <= visibility_max),
  UNIQUE(destination_id, name)
);

-- Table: species
-- Stores marine species names
CREATE TABLE species (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  CHECK (name = LOWER(TRIM(name)))
);

-- Table: dive_site_species
-- Junction table for many-to-many relationship between dive sites and species
CREATE TABLE dive_site_species (
  dive_site_id INTEGER NOT NULL,
  species_id   INTEGER NOT NULL,
  PRIMARY KEY (dive_site_id, species_id),
  FOREIGN KEY (dive_site_id) REFERENCES dive_sites(id) ON DELETE CASCADE,
  FOREIGN KEY (species_id)   REFERENCES species(id)   ON DELETE CASCADE
);

-- Table: monthly_data
-- Stores monthly temperature and season data for each destination
CREATE TABLE monthly_data (
  id              INTEGER PRIMARY KEY,
  destination_id  INTEGER NOT NULL,
  month           INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  water_temp      REAL,
  air_temp        REAL,
  season          TEXT NOT NULL CHECK (season IN ('Dry','Wet','Shoulder')),
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  UNIQUE(destination_id, month)
);

-- Indexes for performance
CREATE INDEX idx_sites_dest            ON dive_sites(destination_id);
CREATE INDEX idx_month_dest            ON monthly_data(destination_id);
CREATE INDEX idx_month_dest_season     ON monthly_data(destination_id, season);
CREATE INDEX idx_junc_site             ON dive_site_species(dive_site_id);
CREATE INDEX idx_junc_species          ON dive_site_species(species_id);
CREATE INDEX idx_species_name          ON species(name);

-- Table: destinations
-- Stores dive destination info
CREATE TABLE destinations (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  region      TEXT,                 -- e.g., "Indian Ocean", "Indonesia"
  description TEXT,
  map_url     TEXT,
  UNIQUE(name, region)              -- noCOALESCE: simple, portable
);