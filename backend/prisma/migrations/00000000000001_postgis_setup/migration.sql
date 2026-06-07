-- Create PostGIS extension first
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add spatial support only after the locations table exists.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'locations'
  ) THEN
    IF NOT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'locations' AND column_name = 'geom'
    ) THEN
      ALTER TABLE "locations" ADD COLUMN geom geography(Point, 4326);
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_indexes
      WHERE schemaname = 'public' AND indexname = 'idx_locations_geom'
    ) THEN
      CREATE INDEX idx_locations_geom ON "locations" USING GIST(geom);
    END IF;

    CREATE OR REPLACE FUNCTION update_location_geom()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS trg_update_location_geom ON "locations";
    CREATE TRIGGER trg_update_location_geom
      BEFORE INSERT OR UPDATE OF latitude, longitude ON "locations"
      FOR EACH ROW EXECUTE FUNCTION update_location_geom();
  END IF;
END $$;
