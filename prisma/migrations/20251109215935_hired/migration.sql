-- CreateEnum
CREATE TYPE "public"."ContractStatus" AS ENUM ('DRAFT', 'PENDING_CANDIDATE', 'PENDING_EMPLOYER', 'FULLY_SIGNED', 'CANCELLED');

-- AlterEnum
ALTER TYPE "public"."ApplicationStatus" ADD VALUE 'HIRED';

-- CreateTable
CREATE TABLE "public"."HiringContract" (
    "id" SERIAL NOT NULL,
    "applicationId" INTEGER NOT NULL,
    "jobId" TEXT NOT NULL,
    "employerId" INTEGER NOT NULL,
    "candidateId" INTEGER NOT NULL,
    "status" "public"."ContractStatus" NOT NULL DEFAULT 'PENDING_CANDIDATE',
    "termsSnapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "employerSignedAt" TIMESTAMP(3),
    "candidateSignedAt" TIMESTAMP(3),

    CONSTRAINT "HiringContract_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HiringContract_applicationId_key" ON "public"."HiringContract"("applicationId");

-- AddForeignKey
ALTER TABLE "public"."HiringContract" ADD CONSTRAINT "HiringContract_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "public"."Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."HiringContract" ADD CONSTRAINT "HiringContract_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "public"."Job"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."HiringContract" ADD CONSTRAINT "HiringContract_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "public"."Employer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."HiringContract" ADD CONSTRAINT "HiringContract_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "public"."Candidate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "public"."Job"
ADD COLUMN     "isHidden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "hiddenAt" TIMESTAMP(3),
ADD COLUMN     "isArchived" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "archivedAt" TIMESTAMP(3);
