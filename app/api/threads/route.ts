import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export interface ThreadSummary {
  readonly id: string;
  readonly title: string;
  readonly turnCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface GroupedThreads {
  readonly today: readonly ThreadSummary[];
  readonly thisWeek: readonly ThreadSummary[];
  readonly earlier: readonly ThreadSummary[];
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({
        threads: { today: [], thisWeek: [], earlier: [] },
      });
    }

    const threads = await prisma.thread.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { turns: true },
        },
      },
    });

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const today: ThreadSummary[] = [];
    const thisWeek: ThreadSummary[] = [];
    const earlier: ThreadSummary[] = [];

    for (const thread of threads) {
      const item: ThreadSummary = {
        id: thread.id,
        title: thread.title,
        turnCount: thread._count.turns,
        createdAt: thread.createdAt.toISOString(),
        updatedAt: thread.updatedAt.toISOString(),
      };

      const threadDate = new Date(thread.updatedAt);
      if (threadDate >= oneDayAgo) {
        today.push(item);
      } else if (threadDate >= sevenDaysAgo) {
        thisWeek.push(item);
      } else {
        earlier.push(item);
      }
    }

    return NextResponse.json({
      threads: { today, thisWeek, earlier },
    });
  } catch (error) {
    console.error("Failed to fetch user threads:", error);
    return NextResponse.json({ error: "Failed to fetch threads." }, { status: 500 });
  }
}