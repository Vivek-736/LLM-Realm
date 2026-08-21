"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useAuth, SignInButton } from "@clerk/nextjs";
import { toast } from "sonner";
import posthog from "posthog-js";
import {
  Trophy,
  AlertCircle,
  RotateCcw,
  Zap,
  ArrowUp,
  X,
  ChevronDown,
  ChevronUp,
  LogIn,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ModelPickerDialog } from "@/features/model-picker/components/model-picker-dialog";
import { FreeModel } from "@/features/model-picker/types";
import { FALLBACK_FREE_MODELS } from "@/features/model-picker/service";
import { useArenaStream } from "@/features/arena/hooks/use-arena-stream";
import { MarkdownContent } from "@/components/ui/markdown-content";

export default function Home() {
  const { isSignedIn } = useAuth();

  const [availableModels, setAvailableModels] = useState<readonly FreeModel[]>(
    FALLBACK_FREE_MODELS
  );

  // Default Trio: NVIDIA Nemotron 3 Ultra (1M), Gemma 4 26B A4B (262K), Laguna S 2.1 (262K)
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
    turns,
    startStreams,
    retrySingleModel,
    castVote,
  } = useArenaStream();

  useEffect(() => {
    posthog.capture("homepage_viewed");

    async function loadModels() {
      try {
        const res = await fetch("/api/models");
        if (res.ok) {
          const data = await res.json();
          if (data.models && data.models.length > 0) {
            setAvailableModels(data.models);
          }
        }
      } catch {
        // Fallback active
      }
    }
    loadModels();
  }, []);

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

  const removeModel = (modelId: string) => {
    if (selectedModelIds.length > 1) {
      setSelectedModelIds((prev) => prev.filter((id) => id !== modelId));
    }
  };

  const toggleMetrics = (key: string) => {
    setShowMetrics((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSendPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      toast.warning("Please sign in to prompt models in the arena");
      return;
    }
    if (!inputPrompt.trim() || isGenerating) return;

    const currentQuery = inputPrompt.trim();
    setInputPrompt("");

    await startStreams(currentQuery, selectedModelIds);
  };

  const activeModelsData = selectedModelIds
    .map((id) => availableModels.find((m) => m.id === id))
    .filter((m): m is FreeModel => Boolean(m));

  const hasStartedTurn = turns.length > 0;

  return (
    <AppShell breadcrumb="Arena">
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-between p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col justify-center">
          {!hasStartedTurn ? (
            /* Clean Minimal Hero State (Matching UI Screenshot) */
            <div className="text-center space-y-4 my-auto py-12 animate-in fade-in duration-300">
              <h1 className="font-editorial text-3xl sm:text-5xl text-foreground font-normal tracking-tight">
                Ask three models at once
              </h1>
              <p className="text-xs sm:text-sm text-foreground-muted max-w-xl mx-auto leading-relaxed">
                One prompt goes to every model you pick. They answer side by side, each with its own real speed and token count, and you decide which one was actually worth it.
              </p>
            </div>
          ) : (
            /* Multi-Turn Sequential Conversation Stream */
            <div className="space-y-10 pb-28 sm:pb-36 animate-in fade-in duration-200">
              {turns.map((turn) => {
                const turnResponses = turn.responses;
                const completedCount = Object.values(turnResponses).filter(
                  (r) => r.status === "completed"
                ).length;
                const canVoteInTurn = completedCount >= 2;

                return (
                  <div key={turn.id} className="space-y-4">
                    {/* User Prompt Message Bubble */}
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

                    {/* Models Response Columns for this Turn */}
                    <div
                      className={`grid gap-4 items-start ${
                        activeModelsData.length === 1
                          ? "grid-cols-1"
                          : activeModelsData.length === 2
                          ? "grid-cols-1 md:grid-cols-2"
                          : "grid-cols-1 lg:grid-cols-3"
                      }`}
                    >
                      {activeModelsData.map((model) => {
                        const state = turnResponses[model.id];
                        const isStreaming = state?.status === "streaming";
                        const isCompleted = state?.status === "completed";
                        const isError = state?.status === "error";
                        const isWinner = turn.winnerId === model.id;
                        const metricKey = `${turn.id}_${model.id}`;
                        const isMetricsOpen = showMetrics[metricKey] !== false; // open by default

                        return (
                          <div
                            key={model.id}
                            className={`flex flex-col rounded-xl border transition-all ${
                              isWinner
                                ? "border-winner bg-surface-elevated shadow-xs ring-1 ring-winner/30"
                                : isError
                                ? "border-error-border bg-surface-elevated"
                                : "border-border bg-surface-elevated hover:border-border-subtle"
                            }`}
                          >
                            {/* Model Header */}
                            <div className="flex items-center justify-between border-b border-border/70 p-3">
                              <div className="flex items-center gap-2 truncate">
                                <div
                                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold font-mono ${
                                    isWinner
                                      ? "border-winner-border bg-winner-bg text-winner"
                                      : "border-border bg-surface text-foreground"
                                  }`}
                                >
                                  {model.initial}
                                </div>
                                <div className="flex flex-col truncate">
                                  <span className="text-xs font-semibold truncate text-foreground">
                                    {model.name}
                                  </span>
                                  <span className="text-[10px] text-foreground-muted truncate">
                                    {model.formattedContext}
                                  </span>
                                </div>
                              </div>

                              {/* Vote Button, Winner Badge, or Loading Spinner */}
                              {isStreaming ? (
                                <div className="flex items-center gap-1 text-[11px] font-mono text-accent">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span>Streaming</span>
                                </div>
                              ) : isError ? (
                                <Badge variant="error" className="text-[10px] py-0">
                                  Error
                                </Badge>
                              ) : isWinner ? (
                                <Badge variant="winner" className="flex items-center gap-1 text-[10px] py-0.5">
                                  <Trophy className="h-2.5 w-2.5" /> Winner
                                </Badge>
                              ) : canVoteInTurn && isCompleted ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-6 px-2 text-[11px] rounded-md text-foreground hover:border-accent hover:text-accent border-border cursor-pointer"
                                  onClick={() => castVote(turn.id, model.id)}
                                >
                                  Vote Best
                                </Button>
                              ) : (
                                <span className="text-[10px] text-foreground-muted">
                                  {isCompleted ? "Completed" : "Waiting"}
                                </span>
                              )}
                            </div>

                            {/* Response Body */}
                            <div className="p-3.5 text-xs font-sans leading-relaxed min-h-[140px] flex-1">
                              {isError ? (
                                <div className="flex flex-col items-center justify-center py-6 text-center space-y-2.5">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-error-bg text-error">
                                    <AlertCircle className="h-4 w-4" />
                                  </div>
                                  <p className="text-[11px] text-foreground-muted max-w-xs">
                                    {state?.errorMessage || "Upstream provider error."}
                                  </p>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={isGenerating}
                                    className="h-6 text-[11px] border-error-border text-error hover:bg-error-bg cursor-pointer"
                                    onClick={() => retrySingleModel(turn.id, model.id, turn.prompt)}
                                  >
                                    <RotateCcw className="h-2.5 w-2.5 mr-1" /> Retry
                                  </Button>
                                </div>
                              ) : state?.content ? (
                                <div>
                                  <MarkdownContent content={state.content} />
                                  {isStreaming && (
                                    <span className="inline-block w-1.5 h-3.5 bg-accent ml-0.5 animate-pulse align-middle" />
                                  )}
                                </div>
                              ) : (
                                <div className="flex items-center justify-center h-full text-[11px] text-foreground-muted/60 py-8">
                                  {isStreaming ? "Connecting stream..." : "Awaiting prompt..."}
                                </div>
                              )}
                            </div>

                            {/* Collapsible Metrics */}
                            <div className="border-t border-border/70">
                              <button
                                type="button"
                                onClick={() => toggleMetrics(metricKey)}
                                className="w-full flex items-center justify-between px-3 py-1 text-[10px] text-foreground-muted hover:bg-surface transition-colors cursor-pointer"
                              >
                                <span className="flex items-center gap-1 font-mono">
                                  <Zap className="h-2.5 w-2.5 text-accent" /> Metrics
                                </span>
                                {isMetricsOpen ? (
                                  <ChevronUp className="h-2.5 w-2.5" />
                                ) : (
                                  <ChevronDown className="h-2.5 w-2.5" />
                                )}
                              </button>

                              {isMetricsOpen && !isError && (
                                <div className="grid grid-cols-4 bg-surface border-t border-border/50 text-[10px] p-2 text-center font-mono">
                                  <div>
                                    <div className="text-foreground-muted">TTFT</div>
                                    <div className="font-medium mt-0.5">
                                      {state?.ttftMs ? `${state.ttftMs}ms` : "-"}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-foreground-muted">Speed</div>
                                    <div className="font-medium mt-0.5">
                                      {state?.tokensPerSec ? `${state.tokensPerSec} t/s` : "-"}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-foreground-muted">Tokens</div>
                                    <div className="font-medium mt-0.5">
                                      {state?.totalTokens || 0}
                                    </div>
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
          )}
        </div>

        {/* Docked Prompt Input Box to Send New Prompts in the Chat */}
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
                    ? hasStartedTurn
                      ? "Send a follow-up message to continue this conversation..."
                      : "Ask anything. Enter to send, shift + enter for a new line."
                    : "Sign in using Clerk to prompt models in the arena..."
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

          {/* Subtitle Line Underneath Prompt Box */}
          <p className="text-center text-[11px] text-foreground-muted">
            One to three models at a time. Every one of them is free.
          </p>
        </div>
      </div>

      {/* Model Picker Modal */}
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