"use client";

import * as React from "react";
import { useState } from "react";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { toast } from "sonner";
import {
  Trophy,
  ArrowUp,
  X,
  ChevronDown,
  ChevronUp,
  LogIn,
  Loader2,
  Share2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ModelPickerDialog } from "@/features/model-picker/components/model-picker-dialog";
import { FreeModel } from "@/features/model-picker/types";
import { FALLBACK_FREE_MODELS } from "@/features/model-picker/service";
import { useArenaStream } from "@/features/arena/hooks/use-arena-stream";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { ThreadData } from "../types";

interface ThreadViewProps {
  readonly initialThread: ThreadData;
}

export function ThreadView({ initialThread }: ThreadViewProps) {
  const { isSignedIn, userId } = useAuth();
  const [thread, setThread] = useState<ThreadData>(initialThread);
  const isOwner = isSignedIn && thread.userId === userId;

  const [availableModels] = useState<readonly FreeModel[]>(FALLBACK_FREE_MODELS);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([
    "nvidia/nemotron-3-ultra-550b-a55b:free",
    "google/gemma-4-26b-a4b-it:free",
    "poolside/laguna-s-2.1:free",
  ]);

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [showMetrics, setShowMetrics] = useState<Record<string, boolean>>({});
  const [inputPrompt, setInputPrompt] = useState<string>("");

  const {
    isGenerating,
    startStreams,
    castVote,
  } = useArenaStream();

  const toggleMetrics = (key: string) => {
    setShowMetrics((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const removeModel = (modelId: string) => {
    if (selectedModelIds.length > 1) {
      setSelectedModelIds((prev) => prev.filter((id) => id !== modelId));
    }
  };

  const toggleModelSelection = (modelId: string) => {
    if (selectedModelIds.includes(modelId)) {
      if (selectedModelIds.length > 1) {
        setSelectedModelIds((prev) => prev.filter((id) => id !== modelId));
      }
    } else {
      if (selectedModelIds.length < 3) {
        setSelectedModelIds((prev) => [...prev, modelId]);
      }
    }
  };

  const handleSendPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      toast.warning("Please sign in to continue this thread in the arena");
      return;
    }
    if (!inputPrompt.trim() || isGenerating) return;

    const currentQuery = inputPrompt.trim();
    setInputPrompt("");
    toast.info("Sending next prompt in this thread...");
    await startStreams(currentQuery, selectedModelIds);

    // Refresh thread turns
    try {
      const res = await fetch(`/api/threads/${thread.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.thread) setThread(data.thread);
      }
    } catch {
      // Non-fatal
    }
  };

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Thread link copied to clipboard");
    }
  };

  const activeModelsData = selectedModelIds
    .map((id) => availableModels.find((m) => m.id === id))
    .filter((m): m is FreeModel => Boolean(m));

  return (
    <AppShell breadcrumb={`Arena / ${thread.title}`}>
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-between p-4 sm:p-6 max-w-5xl mx-auto space-y-8">
        {/* Thread Header with Share Trigger */}
        <div className="flex items-center justify-between border-b border-border/70 pb-4">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl text-foreground font-normal">
              {thread.title}
            </h1>
            <p className="text-xs text-foreground-muted mt-0.5">
              {thread.turns.length} turn{thread.turns.length === 1 ? "" : "s"} · Public Benchmark
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="h-8 text-xs rounded-lg flex items-center gap-1.5 border-border hover:bg-surface-hover text-foreground cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5 text-accent" />
            <span>Share</span>
          </Button>
        </div>

        {/* Multi-Turn Conversation History */}
        <div className="space-y-10 flex-1 pb-28 sm:pb-36">
          {thread.turns.map((turn) => {
            const turnVote = turn.votes[0]?.selectedModelId;

            return (
              <div key={turn.id} className="space-y-5">
                {/* User Prompt */}
                <div className="flex justify-end">
                  <div className="max-w-2xl rounded-2xl rounded-tr-xs bg-surface-elevated border border-border px-4 py-3 shadow-2xs">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-accent block mb-1">
                      You
                    </span>
                    <p className="text-sm font-medium text-foreground leading-relaxed">
                      {turn.prompt}
                    </p>
                  </div>
                </div>

                {/* Model Column Responses */}
                <div
                  className={`grid gap-4 items-start ${
                    turn.messages.length === 1
                      ? "grid-cols-1"
                      : turn.messages.length === 2
                      ? "grid-cols-1 md:grid-cols-2"
                      : "grid-cols-1 lg:grid-cols-3"
                  }`}
                >
                  {turn.messages.map((msg) => {
                    const isWinner = turnVote === msg.modelId;
                    const modelInfo = availableModels.find((m) => m.id === msg.modelId);
                    const initial = modelInfo?.initial || msg.modelId.charAt(0).toUpperCase();
                    const name = modelInfo?.name || msg.modelId.split("/")[1] || msg.modelId;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col rounded-xl border transition-all ${
                          isWinner
                            ? "border-winner bg-surface-elevated shadow-xs ring-1 ring-winner/30"
                            : "border-border bg-surface-elevated"
                        }`}
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-border/70 p-3">
                          <div className="flex items-center gap-2 truncate">
                            <div
                              className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold font-mono ${
                                isWinner
                                  ? "border-winner-border bg-winner-bg text-winner"
                                  : "border-border bg-surface text-foreground"
                              }`}
                            >
                              {initial}
                            </div>
                            <span className="text-xs font-semibold truncate text-foreground">
                              {name}
                            </span>
                          </div>

                          {isWinner && (
                            <Badge variant="winner" className="flex items-center gap-1 text-[10px] py-0.5">
                              <Trophy className="h-2.5 w-2.5" /> Winner
                            </Badge>
                          )}
                        </div>

                        {/* Content */}
                        <div className="p-3.5 text-xs font-sans text-foreground leading-relaxed min-h-[120px] flex-1 overflow-hidden">
                          <MarkdownContent content={msg.content} />
                        </div>

                        {/* Metrics */}
                        <div className="border-t border-border/70">
                          <button
                            type="button"
                            onClick={() => toggleMetrics(msg.id)}
                            className="w-full flex items-center justify-between px-3 py-1 text-[10px] text-foreground-muted hover:bg-surface transition-colors"
                          >
                            <span className="font-mono">Metrics</span>
                            {showMetrics[msg.id] ? (
                              <ChevronUp className="h-2.5 w-2.5" />
                            ) : (
                              <ChevronDown className="h-2.5 w-2.5" />
                            )}
                          </button>

                          {showMetrics[msg.id] && (
                            <div className="grid grid-cols-4 bg-surface border-t border-border/50 text-[10px] p-2 text-center font-mono">
                              <div>
                                <div className="text-foreground-muted">TTFT</div>
                                <div className="font-medium mt-0.5">{msg.ttftMs !== null ? `${msg.ttftMs}ms` : "-"}</div>
                              </div>
                              <div>
                                <div className="text-foreground-muted">Speed</div>
                                <div className="font-medium mt-0.5">{msg.tokensPerSec !== null ? `${msg.tokensPerSec} t/s` : "-"}</div>
                              </div>
                              <div>
                                <div className="text-foreground-muted">Tokens</div>
                                <div className="font-medium mt-0.5">{msg.totalTokens ?? 0}</div>
                              </div>
                              <div>
                                <div className="text-foreground-muted">Cost</div>
                                <div className="font-medium mt-0.5">$0.0000</div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Docked Prompt Input Box to continue thread */}
        <div className="sticky bottom-0 z-20 pt-4 pb-3 bg-linear-to-t from-background via-background/95 to-transparent">
          <div className="rounded-2xl border border-border bg-surface-elevated p-3.5 sm:p-4 shadow-sm">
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
                placeholder={
                  isSignedIn
                    ? "Reply to this thread. Enter to send, shift + enter for a new line."
                    : "Sign in to continue this conversation..."
                }
                disabled={!isSignedIn || isGenerating}
                className="w-full resize-none border-0 bg-transparent p-0 text-xs sm:text-sm text-foreground focus:outline-none focus-visible:ring-0 disabled:opacity-50"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40">
                {/* Model Selection Chips & Change Models Pill */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {activeModelsData.map((model) => (
                    <div
                      key={model.id}
                      className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-sans text-foreground"
                    >
                      <span className="truncate max-w-[130px]">
                        {model.name}
                      </span>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => removeModel(model.id)}
                        className="text-foreground-muted hover:text-error ml-0.5 rounded-full p-0.5 focus:outline-none disabled:opacity-40"
                        aria-label={`Remove ${model.name}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setIsPickerOpen(true)}
                    className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-surface-hover transition-colors disabled:opacity-40"
                  >
                    Change models
                  </button>
                </div>

                {/* Submit Arrow Button */}
                {isSignedIn ? (
                  <button
                    type="submit"
                    disabled={!inputPrompt.trim() || isGenerating}
                    className="h-8 w-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-opacity shadow-2xs shrink-0 cursor-pointer"
                    aria-label="Send prompt"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                    )}
                  </button>
                ) : (
                  <SignInButton mode="modal">
                    <Button size="sm" className="text-xs h-7 px-3 rounded-full font-medium flex items-center gap-1.5">
                      <LogIn className="h-3 w-3" />
                      <span>Sign In</span>
                    </Button>
                  </SignInButton>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <ModelPickerDialog
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        availableModels={availableModels}
        selectedModelIds={selectedModelIds}
        onToggleModel={toggleModelSelection}
      />
    </AppShell>
  );
}