-- Add visa/annual ticket benefit columns to Job
ALTER TABLE "Job"
  ADD COLUMN "visaProvided" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "annualTicket" BOOLEAN NOT NULL DEFAULT false;
