-- CreateTable
CREATE TABLE "Account" (
    "id" TEXT NOT NULL,
    "pointsBalance" INTEGER NOT NULL DEFAULT 0,
    "creditsBalance" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreditClaim" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "pointsSpent" INTEGER NOT NULL,
    "creditsAwarded" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CreditClaim_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CreditClaim_accountId_idx" ON "CreditClaim"("accountId");

-- AddForeignKey
ALTER TABLE "CreditClaim" ADD CONSTRAINT "CreditClaim_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
