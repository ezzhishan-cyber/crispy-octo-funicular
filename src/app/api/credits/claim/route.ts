import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

// How many points convert into a single credit.
const POINTS_PER_CREDIT = 100;

const claimSchema = z.object({
  accountId: z.string().min(1),
  points: z.number().int().positive(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = claimSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const { accountId, points } = parsed.data;
  const creditsAwarded = Math.floor(points / POINTS_PER_CREDIT);

  if (creditsAwarded < 1) {
    return NextResponse.json(
      {
        error: `At least ${POINTS_PER_CREDIT} points are required to claim 1 credit`,
      },
      { status: 400 }
    );
  }

  const pointsSpent = creditsAwarded * POINTS_PER_CREDIT;

  try {
    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const account = await tx.account.findUnique({ where: { id: accountId } });

      if (!account) {
        throw new NotFoundError();
      }

      if (account.pointsBalance < pointsSpent) {
        throw new InsufficientPointsError();
      }

      const updatedAccount = await tx.account.update({
        where: { id: accountId },
        data: {
          pointsBalance: { decrement: pointsSpent },
          creditsBalance: { increment: creditsAwarded },
        },
      });

      const claim = await tx.creditClaim.create({
        data: { accountId, pointsSpent, creditsAwarded },
      });

      return { updatedAccount, claim };
    });

    return NextResponse.json(
      {
        claimId: result.claim.id,
        pointsSpent,
        creditsAwarded,
        pointsBalance: result.updatedAccount.pointsBalance,
        creditsBalance: result.updatedAccount.creditsBalance,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }
    if (error instanceof InsufficientPointsError) {
      return NextResponse.json(
        { error: "Insufficient points balance" },
        { status: 400 }
      );
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json({ error: "Database error" }, { status: 502 });
    }
    throw error;
  }
}

class NotFoundError extends Error {}
class InsufficientPointsError extends Error {}
