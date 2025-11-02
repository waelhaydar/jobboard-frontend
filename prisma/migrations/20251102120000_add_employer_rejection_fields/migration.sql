-- Add approval status tracking and rejection metadata to employers
ALTER TABLE "Employer"
ADD COLUMN "approvalStatus" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN "rejectionReason" TEXT,
ADD COLUMN "rejectedAt" TIMESTAMP(3);

-- Backfill approval status based on existing boolean flag
UPDATE "Employer"
SET "approvalStatus" = CASE
  WHEN "approved" = TRUE THEN 'approved'
  ELSE 'pending'
END;
