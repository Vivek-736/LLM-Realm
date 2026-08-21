import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    const body = await req.json();
    const { prompt, threadId } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }

    // Ensure user exists in Prisma DB if signed in
    if (userId) {
      const user = await currentUser();
      const email = user?.emailAddresses[0]?.emailAddress ?? null;
      await prisma.user.upsert({
        where: { id: userId },
        update: { email },
        create: { id: userId, email },
      }).catch((e: unknown) => console.error("User upsert error:", e));
    }

    let activeThreadId = threadId;

    if (!activeThreadId) {
      const cleanPrompt = prompt.trim();
      const title = cleanPrompt.length > 40 ? `${cleanPrompt.slice(0, 40).trim()}...` : cleanPrompt;

      const thread = await prisma.thread.create({
        data: {
          userId: userId || null,
          title,
          isPublic: true,
        },
      });
      activeThreadId = thread.id;
    } else {
      // Update thread's updatedAt and assign userId if missing
      await prisma.thread.update({
        where: { id: activeThreadId },
        data: {
          updatedAt: new Date(),
          ...(userId ? { userId } : {}),
        },
      }).catch((e: unknown) => console.error("Thread update error:", e));
    }

    // Count existing turns for turnIndex
    const existingTurnCount = await prisma.turn.count({
      where: { threadId: activeThreadId },
    });

    const turn = await prisma.turn.create({
      data: {
        threadId: activeThreadId,
        prompt,
        turnIndex: existingTurnCount + 1,
      },
    });

    return NextResponse.json({
      success: true,
      threadId: activeThreadId,
      turnId: turn.id,
      turnIndex: turn.turnIndex,
    });
  } catch (error) {
    console.error("Failed to initialize turn:", error);
    return NextResponse.json({ error: "Failed to initialize turn." }, { status: 500 });
  }
}