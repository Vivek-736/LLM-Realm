"use client";

import { PanelLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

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

const DEFAULT_MODEL_RECORDS: readonly ModelWinRecord[] = [
  { initial: "L", fullName: "Llama 3.3 70B", wins: 0, totalTurns: 2 },
  { initial: "G", fullName: "Gemini 2.0 Flash", wins: 2, totalTurns: 2, isLeader: true },
  { initial: "M", fullName: "Mistral Small 24B", wins: 0, totalTurns: 2 },
];

export function TopBar({
  onToggleSidebar,
  breadcrumb = "Arena / Thread 1",
  modelRecords = DEFAULT_MODEL_RECORDS,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md">
      {/* Left: Sidebar Toggle & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-elevated text-foreground-muted hover:bg-surface-hover hover:text-foreground transition-colors"
          aria-label="Toggle sidebar navigation"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-wide text-foreground-muted uppercase">
            {breadcrumb}
          </span>
        </div>
      </div>

      {/* Right: Model Win Rates in Thread & Share Trigger */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5" title="Thread Win Records">
          {modelRecords.map((record) => (
            <div
              key={record.fullName}
              className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-mono transition-colors ${
                record.isLeader
                  ? "border-winner-border bg-winner-bg text-winner font-bold"
                  : "border-border bg-surface-elevated text-foreground-muted"
              }`}
              title={`${record.fullName}: ${record.wins} wins out of ${record.totalTurns} turns`}
            >
              <span className="font-semibold uppercase">{record.initial}</span>
              <span className="text-[10px] opacity-70">
                {record.wins}/{record.totalTurns}
              </span>
            </div>
          ))}
        </div>

        {/* Share Button Placeholder */}
        <Button
          variant="outline"
          size="sm"
          className="hidden sm:flex items-center gap-1.5 text-xs h-7 px-2.5"
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(window.location.href);
              alert("Thread link copied to clipboard!");
            }
          }}
        >
          <Share2 className="h-3 w-3 text-accent" />
          <span>Share</span>
        </Button>
      </div>
    </header>
  );
}