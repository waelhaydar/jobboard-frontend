-- CreateEnum
CREATE TYPE "public"."EducationLevel" AS ENUM ('HIGH_SCHOOL', 'DIPLOMA', 'ASSOCIATE', 'BACHELOR', 'MASTERS', 'PHD');

-- CreateEnum
CREATE TYPE "public"."CareerLevel" AS ENUM ('JUNIOR', 'MID', 'SENIOR');

-- AlterTable
ALTER TABLE "public"."Job" ADD COLUMN     "requiredCareerLevel" "public"."CareerLevel",
ADD COLUMN     "requiredEducationLevel" "public"."EducationLevel",
ADD COLUMN     "requiredYearsExperience" INTEGER;
