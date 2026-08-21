"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { Globe, User } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { LeaderboardEntry } from "@/app/api/leaderboard/route";

export default function LeaderboardPage() {
  const { isSignedIn } = useAuth();
  const [scope, setScope] = useState<"global" | "personal">("global");
  const [entries, setEntries] = useState<readonly LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadLeaderboard() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?scope=${scope}`);
        if (res.ok) {
          const data = await res.json();
          if (data.entries) {
            setEntries(data.entries);
          }
        }
      } catch {
        // Non-fatal
      } finally {
        setIsLoading(false);
      }
    }
    loadLeaderboard();
  }, [scope]);

  return (
    <AppShell breadcrumb="Leaderboard">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        {/* Page Header (Matching UI Sketch) */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl text-foreground font-normal tracking-tight">
                Leaderboard
              </h1>
              <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed mt-1">
                Real votes and real per-call numbers. Which model is actually worth using.
              </p>
            </div>

            {/* Global / Personal Segmented Tab Switch */}
            <div className="flex items-center rounded-xl border border-border bg-surface p-1 self-start shadow-2xs">
              <button
                type="button"
                onClick={() => setScope("global")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                  scope === "global"
                    ? "bg-surface-elevated text-foreground shadow-2xs"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Global</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isSignedIn) {
                    setScope("personal");
                  } else {
                    setScope("personal");
                  }
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                  scope === "personal"
                    ? "bg-surface-elevated text-foreground shadow-2xs"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>Personal</span>
              </button>
            </div>
          </div>
        </div>

        {/* Leaderboard Table Card (Matching Sketch) */}
        <div className="rounded-2xl border border-border bg-surface-elevated overflow-hidden shadow-xs">
          {/* Table Header */}
          <div className="grid grid-cols-12 px-5 py-3 text-[11px] font-mono tracking-wider uppercase text-foreground-muted border-b border-border/60">
            <div className="col-span-6 sm:col-span-5">MODEL</div>
            <div className="col-span-3 sm:col-span-4">WIN RATE</div>
            <div className="col-span-3 sm:col-span-3 grid grid-cols-2 text-right">
              <div>SPEED</div>
              <div>TTFT</div>
            </div>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-border/40">
            {entries.map((entry) => {
              const isFirst = entry.rank === 1 && entry.wins > 0;

              return (
                <div
                  key={entry.modelId}
                  className={`grid grid-cols-12 items-center px-5 py-3.5 transition-colors ${
                    isFirst
                      ? "bg-accent/5 hover:bg-accent/8"
                      : "hover:bg-surface-hover/30"
                  }`}
                >
                  {/* Model Column */}
                  <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0 pr-2">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-mono font-medium shrink-0 ${
                        isFirst
                          ? "border-accent bg-accent text-accent-foreground shadow-2xs"
                          : "border-border bg-surface text-foreground"
                      }`}
                    >
                      {entry.initial}
                    </div>

                    <div className="flex flex-col min-w-0 truncate">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-semibold text-foreground truncate">
                          {entry.name}
                        </span>
                        {isFirst && (
                          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-accent border border-accent/30">
                            #1 LEADER
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-foreground-muted truncate">
                        {entry.vendor}
                      </span>
                    </div>
                  </div>

                  {/* Win Rate Column (Bold Accent + Bar) */}
                  <div className="col-span-3 sm:col-span-4 flex flex-col justify-center gap-1 pr-2">
                    <span className="text-xs font-semibold text-accent font-mono">
                      {entry.winRateText}
                    </span>
                    {/* Win Rate Progress Bar */}
                    <div className="w-24 sm:w-32 h-1.5 rounded-full bg-border overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, Math.min(100, entry.winRatePercent))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Speed & TTFT Columns */}
                  <div className="col-span-3 sm:col-span-3 grid grid-cols-2 text-right text-xs font-mono">
                    <div className="text-foreground font-medium">
                      {entry.totalTurns > 0 ? `${entry.avgSpeedTps} t/s` : "-"}
                    </div>
                    <div className="text-foreground-muted">
                      {entry.totalTurns > 0 ? `${entry.avgTtftMs}ms` : "-"}
                    </div>
                  </div>
                </div>
              );
            })}

            {entries.length === 0 && !isLoading && (
              <div className="py-12 text-center text-xs text-foreground-muted space-y-1">
                <p className="font-medium text-foreground">No votes recorded yet.</p>
                <p>Prompt models in the arena and cast votes to rank models on the leaderboard.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}