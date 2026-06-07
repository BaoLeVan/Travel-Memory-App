-- CreateEnum
CREATE TYPE IF NOT EXISTS "LocationCategory" AS ENUM (
  'RESTAURANT',
  'HOTEL',
  'ATTRACTION',
  'NATURE',
  'SHOPPING',
  'ENTERTAINMENT',
  'TRANSPORT',
  'OTHER'
);

-- CreateEnum
CREATE TYPE IF NOT EXISTS "MediaType" AS ENUM (
  'IMAGE',
  'VIDEO'
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "password_hash" TEXT,
  "display_name" TEXT NOT NULL,
  "avatar_url" TEXT,
  "google_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "locations" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "notes" TEXT,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "country" TEXT,
  "city" TEXT,
  "address" TEXT,
  "visit_date" TIMESTAMP(3) NOT NULL,
  "rating" INTEGER DEFAULT 0,
  "category" "LocationCategory" NOT NULL DEFAULT 'OTHER',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "media" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "location_id" TEXT NOT NULL,
  "type" "MediaType" NOT NULL,
  "url" TEXT NOT NULL,
  "thumbnail_url" TEXT,
  "original_name" TEXT NOT NULL,
  "mime_type" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "tags" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "tags_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "location_tags" (
  "location_id" TEXT NOT NULL,
  "tag_id" TEXT NOT NULL,
  CONSTRAINT "location_tags_pkey" PRIMARY KEY ("location_id","tag_id")
);

CREATE TABLE IF NOT EXISTS "shared_maps" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "is_public" BOOLEAN NOT NULL DEFAULT true,
  "expires_at" TIMESTAMP(3),
  "filters" JSONB,
  "view_count" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "shared_maps_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ai_stories" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "prompt" TEXT NOT NULL,
  "location_ids" TEXT[],
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ai_stories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "users_google_id_key" ON "users"("google_id");
CREATE INDEX IF NOT EXISTS "locations_user_id_idx" ON "locations"("user_id");
CREATE INDEX IF NOT EXISTS "locations_visit_date_idx" ON "locations"("visit_date");
CREATE INDEX IF NOT EXISTS "locations_country_idx" ON "locations"("country");
CREATE INDEX IF NOT EXISTS "media_location_id_idx" ON "media"("location_id");
CREATE INDEX IF NOT EXISTS "media_user_id_idx" ON "media"("user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "tags_name_key" ON "tags"("name");
CREATE UNIQUE INDEX IF NOT EXISTS "shared_maps_slug_key" ON "shared_maps"("slug");
CREATE INDEX IF NOT EXISTS "shared_maps_slug_idx" ON "shared_maps"("slug");
CREATE INDEX IF NOT EXISTS "ai_stories_user_id_idx" ON "ai_stories"("user_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'locations_user_id_fkey') THEN
    ALTER TABLE "locations" ADD CONSTRAINT "locations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'media_user_id_fkey') THEN
    ALTER TABLE "media" ADD CONSTRAINT "media_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'media_location_id_fkey') THEN
    ALTER TABLE "media" ADD CONSTRAINT "media_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'location_tags_location_id_fkey') THEN
    ALTER TABLE "location_tags" ADD CONSTRAINT "location_tags_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'location_tags_tag_id_fkey') THEN
    ALTER TABLE "location_tags" ADD CONSTRAINT "location_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'shared_maps_user_id_fkey') THEN
    ALTER TABLE "shared_maps" ADD CONSTRAINT "shared_maps_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ai_stories_user_id_fkey') THEN
    ALTER TABLE "ai_stories" ADD CONSTRAINT "ai_stories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
