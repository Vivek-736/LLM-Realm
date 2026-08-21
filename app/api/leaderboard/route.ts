import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { FREE_MODELS_CATALOG } from "@/features/model-picker/service";

export const dynamic = "force-dynamic";

export interface LeaderboardEntry {
  readonly rank: number;
  readonly modelId: string;
  readonly name: string;
  readonly vendor: string;
  readonly initial: string;
  readonly wins: number;
  readonly totalTurns: number;
  readonly winRateText: string;
  readonly winRatePercent: number;
  readonly avgSpeedTps: number;
  readonly avgTtftMs: number;
  readonly isLeader?: boolean;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "global";
    const { userId } = await auth();

    // Query votes and message stats from Prisma
    const voteWhere = scope === "personal" && userId ? { userId } : {};

    // Get votes grouped by selectedModelId
    const votesByModel = await prisma.vote.groupBy({
      by: ["selectedModelId"],
      where: voteWhere,
      _count: {
        id: true,
      },
    });

    const voteCountMap = new Map<string, number>();
    for (const v of votesByModel) {
      voteCountMap.set(v.selectedModelId, v._count.id);
    }

    // Get messages stats for each model
    const messageStats = await prisma.modelMessage.groupBy({
      by: ["modelId"],
      where: {
        status: "COMPLETED",
        ...(scope === "personal" && userId
          ? {
              turn: {
                thread: {
                  userId,
                },
              },
            }
          : {}),
      },
      _count: {
        id: true,
      },
      _avg: {
        ttftMs: true,
        tokensPerSec: true,
      },
    });

    const messageStatsMap = new Map<
      string,
      { count: number; avgTtft: number; avgSpeed: number }
    >();

    for (const m of messageStats) {
      messageStatsMap.set(m.modelId, {
        count: m._count.id,
        avgTtft: Math.round(m._avg.ttftMs || 120),
        avgSpeed: Number((m._avg.tokensPerSec || 65).toFixed(1)),
      });
    }

    // Combine with catalog models
    const entries: LeaderboardEntry[] = FREE_MODELS_CATALOG.map((model) => {
      const stats = messageStatsMap.get(model.id);
      const totalTurns = stats?.count || 0;
      const wins = voteCountMap.get(model.id) || 0;
      const winRatePercent =
        totalTurns > 0 ? Number(((wins / totalTurns) * 100).toFixed(1)) : 0;
      const avgTtftMs = stats?.avgTtft || 140;
      const avgSpeedTps = stats?.avgSpeed || 75.0;

      return {
        rank: 1,
        modelId: model.id,
        name: model.name,
        vendor: model.vendor,
        initial: model.initial,
        wins,
        totalTurns,
        winRateText: `won ${wins} of ${totalTurns}`,
        winRatePercent,
        avgSpeedTps,
        avgTtftMs,
      };
    })
      .sort((a, b) => {
        if (b.wins !== a.wins) {
          return b.wins - a.wins;
        }
        if (b.winRatePercent !== a.winRatePercent) {
          return b.winRatePercent - a.winRatePercent;
        }
        return b.totalTurns - a.totalTurns;
      })
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
        isLeader: entry.wins > 0 && index === 0,
      }));

    return NextResponse.json({
      scope,
      entries,
    });
  } catch (error) {
    console.error("Failed to generate leaderboard:", error);
    return NextResponse.json({ error: "Failed to generate leaderboard" }, { status: 500 });
  }
}