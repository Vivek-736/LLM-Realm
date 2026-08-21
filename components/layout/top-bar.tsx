"use client";

import { PanelLeft } from "lucide-react";

interface ModelWinRecord {
  readonly initial: string;
  readonly fullName: string;
  readonly wins: number;
  readonly totalTurns: number;
  readonly isLeader?: boolean;
}

interface TopBarProps {
  onToggleSidebar: () => void;
  breadcrumb?: string;
  modelRecords?: readonly ModelWinRecord[];
}

export function TopBar({
  onToggleSidebar,
  breadcrumb = "Arena",
  modelRecords,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-border/80 bg-background/90 px-4 backdrop-blur-md">
      {/* Left: Sidebar Toggle & Minimal Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-foreground transition-colors shadow-2xs cursor-pointer"
          aria-label="Toggle sidebar navigation"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <span className="text-xs font-medium text-foreground tracking-wide">
          {breadcrumb}
        </span>
      </div>

      {/* Right: Model Win Pills (if any) & Free Tier Live Status Indicator */}
      <div className="flex items-center gap-2 sm:gap-3">
        {modelRecords && modelRecords.length > 0 && (
          <div className="flex items-center gap-1.5" title="Thread Win Records">
            {modelRecords.map((record) => (
              <div
                key={record.fullName}
                className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-mono transition-colors ${
                  record.isLeader
                    ? "border-winner-border bg-winner-bg text-winner font-medium"
                    : "border-border bg-surface text-foreground-muted"
                }`}
                title={`${record.fullName}: ${record.wins} wins`}
              >
                <span className="font-semibold uppercase">{record.initial}</span>
                <span className="text-[10px] opacity-70">
                  {record.wins}/{record.totalTurns}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Subtle Non-functional Live Status Badge */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-mono text-foreground-muted select-none">
          <span className="h-1.5 w-1.5 rounded-full bg-winner animate-pulse" />
          <span>Free Tier Active</span>
        </div>
      </div>
    </header>
  );
}