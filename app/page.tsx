"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import posthog from "posthog-js";
import {
  Trophy,
  AlertCircle,
  RotateCcw,
  Zap,
  Clock,
  Coins,
  ArrowUp,
  X,
  Plus,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ModelColumn {
  readonly id: string;
  readonly initial: string;
  readonly fullName: string;
  readonly shortName: string;
  readonly status: "completed" | "winner" | "error";
  readonly content: string;
  readonly ttftMs: number;
  readonly speedTps: number;
  readonly totalTokens: number;
  readonly cost: string;
  readonly winRecord: string;
  readonly errorMessage?: string;
}

const INITIAL_MODELS: readonly ModelColumn[] = [
  {
    id: "model-1",
    initial: "L",
    fullName: "meta-llama/llama-3.3-70b-instruct:free",
    shortName: "Llama 3.3 70B",
    status: "completed",
    content:
      "A pure function avoids mutating external state and always produces the same output for a given input:\n\n```typescript\nexport const computeThroughput = (\n  tokens: number,\n  durationMs: number\n): number => {\n  if (durationMs <= 0) return 0;\n  return Number(((tokens / durationMs) * 1000).toFixed(2));\n};\n```",
    ttftMs: 182,
    speedTps: 64.2,
    totalTokens: 284,
    cost: "$0.0000",
    winRecord: "0/2",
  },
  {
    id: "model-2",
    initial: "G",
    fullName: "google/gemini-2.0-flash-exp:free",
    shortName: "Gemini 2.0 Flash",
    status: "winner",
    content:
      "Here is a functional, immutable implementation using readonly timestamps and reducer math:\n\n```typescript\ninterface StreamChunk {\n  readonly timestamp: number;\n  readonly tokenCount: number;\n}\n\nexport const calcThroughput = (\n  chunks: readonly StreamChunk[]\n): number => {\n  if (chunks.length < 2) return 0;\n  const elapsed = chunks[chunks.length - 1].timestamp - chunks[0].timestamp;\n  const total = chunks.reduce((acc, c) => acc + c.tokenCount, 0);\n  return elapsed > 0 ? (total / elapsed) * 1000 : 0;\n};\n```",
    ttftMs: 118,
    speedTps: 92.5,
    totalTokens: 312,
    cost: "$0.0000",
    winRecord: "2/2",
  },
  {
    id: "model-3",
    initial: "M",
    fullName: "mistralai/mistral-small-24b-instruct:free",
    shortName: "Mistral Small 24B",
    status: "error",
    content: "",
    ttftMs: 0,
    speedTps: 0,
    totalTokens: 0,
    cost: "$0.0000",
    winRecord: "0/2",
    errorMessage:
      "The upstream provider encountered a temporary timeout. The other two models answered without interruption.",
  },
];

export default function Home() {
  const [selectedWinnerId, setSelectedWinnerId] = useState<string>("model-2");
  const [showMetrics, setShowMetrics] = useState<Record<string, boolean>>({
    "model-1": true,
    "model-2": true,
    "model-3": true,
  });
  const [inputPrompt, setInputPrompt] = useState<string>("");
  const [userQuery, setUserQuery] = useState<string>(
    "Write a pure function in TypeScript that computes token throughput given a stream chunk array."
  );

  const [activeModels, setActiveModels] = useState<string[]>([
    "meta-llama/llama-3.3-70b-instruct:free",
    "google/gemini-2.0-flash-exp:free",
    "mistralai/mistral-small-24b-instruct:free",
  ]);

  useEffect(() => {
    posthog.capture("homepage_viewed");
  }, []);

  const toggleMetrics = (modelId: string) => {
    setShowMetrics((prev) => ({
      ...prev,
      [modelId]: !prev[modelId],
    }));
  };

  const handleVote = (modelId: string) => {
    setSelectedWinnerId(modelId);
    posthog.capture("vote_submitted", { modelId });
  };

  const handleRemoveModel = (modelName: string) => {
    if (activeModels.length > 1) {
      setActiveModels((prev) => prev.filter((m) => m !== modelName));
    }
  };

  const handleSendPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;
    setUserQuery(inputPrompt);
    setInputPrompt("");
    posthog.capture("prompt_sent", { promptLength: inputPrompt.length });
  };

  const visibleModels = INITIAL_MODELS.filter((m) =>
    activeModels.includes(m.fullName)
  );

  return (
    <AppShell breadcrumb="Arena / Thread 1">
      <div className="flex h-full flex-col justify-between p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        {/* Scrollable Conversation Stream */}
        <div className="space-y-6 flex-1">
          {/* User Prompt Message Bubble (Aligned Right as per UI Sketch) */}
          <div className="flex justify-end">
            <div className="max-w-2xl rounded-2xl rounded-tr-xs bg-surface-elevated border border-border px-4 py-3 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-accent block mb-1">
                You
              </span>
              <p className="text-sm font-medium text-foreground leading-relaxed">
                {userQuery}
              </p>
            </div>
          </div>

          {/* Multi-Model Juxtaposed Columns (1 to 3 columns per UI Sketch) */}
          <div
            className={`grid gap-4 items-start ${
              visibleModels.length === 1
                ? "grid-cols-1"
                : visibleModels.length === 2
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-1 lg:grid-cols-3"
            }`}
          >
            {visibleModels.map((model) => {
              const isWinner = selectedWinnerId === model.id;
              const isError = model.status === "error";

              return (
                <div
                  key={model.id}
                  className={`flex flex-col rounded-lg border transition-all ${
                    isWinner
                      ? "border-winner bg-surface-elevated shadow-md ring-1 ring-winner/40"
                      : isError
                      ? "border-error-border bg-surface"
                      : "border-border bg-surface hover:border-border-subtle"
                  }`}
                >
                  {/* Model Column Header */}
                  <div className="flex items-center justify-between border-b border-border p-3">
                    <div className="flex items-center gap-2 truncate">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold font-mono ${
                          isWinner
                            ? "border-winner-border bg-winner-bg text-winner"
                            : "border-border bg-surface-elevated text-foreground"
                        }`}
                      >
                        {model.initial}
                      </div>
                      <div className="flex flex-col truncate">
                        <span className="text-xs font-semibold truncate text-foreground">
                          {model.shortName}
                        </span>
                        <span className="text-[10px] text-foreground-muted truncate">
                          {model.fullName.split("/")[0]}
                        </span>
                      </div>
                    </div>

                    {/* Response Picker Button / Winner Badge */}
                    {isError ? (
                      <Badge variant="error" className="text-[10px]">
                        Timeout
                      </Badge>
                    ) : isWinner ? (
                      <Badge variant="winner" className="flex items-center gap-1 text-[11px]">
                        <Trophy className="h-3 w-3" /> Winner
                      </Badge>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs text-foreground-muted hover:text-accent hover:border-accent"
                        onClick={() => handleVote(model.id)}
                      >
                        Vote Best
                      </Button>
                    )}
                  </div>

                  {/* Response Content Body */}
                  <div className="p-4 text-xs sm:text-sm font-sans leading-relaxed min-h-[160px] flex-1">
                    {isError ? (
                      <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error-bg text-error">
                          <AlertCircle className="h-5 w-5" />
                        </div>
                        <p className="text-xs text-foreground-muted max-w-xs">
                          {model.errorMessage}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs border-error-border text-error hover:bg-error-bg"
                          onClick={() => alert(`Retrying ${model.shortName}...`)}
                        >
                          <RotateCcw className="h-3 w-3 mr-1" /> Retry Model
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-foreground">{model.content.split("```")[0]}</p>
                        {model.content.includes("```") && (
                          <pre className="p-3 rounded bg-background border border-border text-[11px] font-mono overflow-x-auto text-foreground">
                            {model.content.split("```typescript")[1]?.replace("```", "") ||
                              model.content}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Metrics Section & Toggle (as in UI Sketch) */}
                  <div className="border-t border-border">
                    <button
                      type="button"
                      onClick={() => toggleMetrics(model.id)}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-foreground-muted hover:bg-surface-hover hover:text-foreground transition-colors"
                    >
                      <span className="flex items-center gap-1 font-mono">
                        <Zap className="h-3 w-3 text-accent" /> Metrics
                      </span>
                      {showMetrics[model.id] ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>

                    {showMetrics[model.id] && !isError && (
                      <div className="grid grid-cols-4 bg-background/50 border-t border-border text-[10px] p-2 text-center">
                        <div>
                          <div className="text-foreground-muted flex items-center justify-center gap-0.5">
                            <Clock className="h-2.5 w-2.5 text-accent" /> TTFT
                          </div>
                          <div className="font-mono font-medium mt-0.5">{model.ttftMs}ms</div>
                        </div>
                        <div>
                          <div className="text-foreground-muted flex items-center justify-center gap-0.5">
                            <Zap className="h-2.5 w-2.5 text-accent" /> Speed
                          </div>
                          <div className="font-mono font-medium mt-0.5">{model.speedTps} t/s</div>
                        </div>
                        <div>
                          <div className="text-foreground-muted">Tokens</div>
                          <div className="font-mono font-medium mt-0.5">{model.totalTokens}</div>
                        </div>
                        <div>
                          <div className="text-foreground-muted flex items-center justify-center gap-0.5">
                            <Coins className="h-2.5 w-2.5" /> Cost
                          </div>
                          <div className="font-mono font-medium mt-0.5">{model.cost}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Docked Prompt Input Box (Matching UI Sketch) */}
        <div className="sticky bottom-0 z-20 rounded-xl border border-border bg-surface p-3 sm:p-4 shadow-lg">
          <form onSubmit={handleSendPrompt} className="space-y-3">
            <textarea
              rows={2}
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendPrompt(e);
                }
              }}
              placeholder="Ask anything. Enter to send, Shift + Enter for a new line..."
              className="w-full resize-none bg-transparent p-0 text-sm placeholder:text-foreground-muted focus:border-0 focus-visible:outline-none focus-visible:ring-0"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/50">
              {/* Model Selection Chips & Add Model Button */}
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs border-dashed text-accent border-accent/40 hover:border-accent hover:bg-accent/10 flex items-center gap-1 font-semibold"
                  onClick={() => alert("Model catalog popover will connect in Feature 5.")}
                >
                  <Plus className="h-3 w-3" />
                  <span>Add Model</span>
                </Button>

                {activeModels.map((model) => (
                  <div
                    key={model}
                    className="flex items-center gap-1 rounded-md border border-border bg-surface-elevated px-2 py-1 text-[11px] font-mono"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span className="truncate max-w-[140px]">
                      {model.split("/")[1] || model}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveModel(model)}
                      className="text-foreground-muted hover:text-error ml-1 p-0.5 rounded focus:outline-none"
                      aria-label={`Remove ${model}`}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
              {/* Submit Button */}
              <Button
                type="submit"
                size="sm"
                className="h-8 w-8 rounded-full p-0 flex items-center justify-center shadow-xs"
                disabled={!inputPrompt.trim()}
                aria-label="Send Prompt"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}