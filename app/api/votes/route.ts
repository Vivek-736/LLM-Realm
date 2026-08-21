import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { getPostHogServer } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: "You must be signed in to cast a vote." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { turnId, selectedModelId } = body;

    if (!turnId || !selectedModelId) {
      return NextResponse.json(
        { error: "Missing turnId or selectedModelId." },
        { status: 400 }
      );
    }

    // Ensure User exists in Prisma database for foreign key constraint
    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0]?.emailAddress ?? null;
    await prisma.user.upsert({
      where: { id: userId },
      update: { email },
      create: { id: userId, email },
    }).catch((e: unknown) => console.error("User upsert error in vote:", e));

    // Verify turn exists
    const turn = await prisma.turn.findUnique({
      where: { id: turnId },
      include: {
        messages: true,
      },
    });

    if (!turn) {
      return NextResponse.json(
        { error: "Turn not found." },
        { status: 404 }
      );
    }

    // Persist vote
    const vote = await prisma.vote.upsert({
      where: {
        turnId_userId: {
          turnId,
          userId,
        },
      },
      update: {
        selectedModelId,
      },
      create: {
        turnId,
        userId,
        selectedModelId,
      },
    });

    // Capture PostHog vote event
    try {
      getPostHogServer().capture({
        distinctId: userId,
        event: "vote_cast",
        properties: {
          turnId,
          selectedModelId,
          modelCount: turn.messages.length,
        },
      });
    } catch {
      // Observability non-fatal
    }

    return NextResponse.json({ success: true, vote });
  } catch (error) {
    console.error("Failed to cast vote:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while casting your vote." },
      { status: 500 }
    );
  }
}