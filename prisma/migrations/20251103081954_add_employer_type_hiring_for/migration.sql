-- CreateEnum
CREATE TYPE "public"."EmployerType" AS ENUM ('COMPANY', 'AGENCY');

-- AlterTable
ALTER TABLE "public"."Employer" ADD COLUMN     "type" "public"."EmployerType" NOT NULL DEFAULT 'COMPANY';

-- AlterTable
ALTER TABLE "public"."Job" ADD COLUMN     "hiringForCompany" TEXT;
