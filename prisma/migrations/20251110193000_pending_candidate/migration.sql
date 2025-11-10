-- CreateTable
CREATE TABLE "PendingCandidate" (
    "id" SERIAL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "verificationCodeHash" TEXT NOT NULL,
    "verificationExpiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "PendingCandidate_email_key" ON "PendingCandidate"("email");
