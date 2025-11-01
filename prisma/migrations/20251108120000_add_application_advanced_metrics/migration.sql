-- AlterTable
ALTER TABLE "public"."Application"
    ADD COLUMN "semanticMatch" JSONB,
    ADD COLUMN "semanticScore" DOUBLE PRECISION,
    ADD COLUMN "semanticNotes" TEXT,
    ADD COLUMN "accomplishmentScore" DOUBLE PRECISION,
    ADD COLUMN "accomplishmentsData" JSONB,
    ADD COLUMN "taxonomyHits" JSONB,
    ADD COLUMN "taxonomyAlignment" JSONB,
    ADD COLUMN "recommendationsData" JSONB,
    ADD COLUMN "roleAlignment" JSONB;
