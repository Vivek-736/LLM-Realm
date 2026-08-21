"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import posthog from "posthog-js";
import {
  Sun,
  Moon,
  Sparkles,
  Trophy,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  Zap,
  Clock,
  Coins,
  Send,
  X,
  Layers,
  Palette,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [selectedWinner, setSelectedWinner] = useState<string>("model-b");
  const [promptText, setPromptText] = useState(
    "Write a pure function in TypeScript that computes token throughput given a stream chunk array."
  );
  const [selectedModels, setSelectedModels] = useState<string[]>([
    "meta-llama/llama-3.3-70b-instruct:free",
    "google/gemini-2.0-flash-exp:free",
    "mistralai/mistral-small-24b-instruct:free",
  ]);

  useEffect(() => {
    posthog.capture("homepage_viewed", { theme });
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(nextTheme);
      document.documentElement.setAttribute("data-theme", nextTheme);
    }
  };

  const removeModel = (modelToRemove: string) => {
    if (selectedModels.length > 1) {
      setSelectedModels((prev) => prev.filter((m) => m !== modelToRemove));
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground font-bold tracking-wider shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight">LLM REALM</span>
                <Badge variant="subtleAccent" className="text-[10px] tracking-wide uppercase">
                  Foundation Demo
                </Badge>
              </div>
              <p className="hidden text-xs text-foreground-muted sm:block">
                Intelligence Juxtaposed &bull; Free-Tier Arena
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="flex items-center gap-2 text-xs"
              aria-label="Toggle color theme"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-4 w-4 text-accent" />
                  <span className="hidden sm:inline">Warm Crema Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-accent" />
                  <span className="hidden sm:inline">Dark Roasted Coffee</span>
                </>
              )}
            </Button>

            <Button size="sm" className="text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Launch Arena</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-3 pt-4 pb-2">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight uppercase">
            Real Votes. Real Metrics. <span className="text-accent">Zero Fluff.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-base sm:text-lg text-foreground-muted">
            Send one prompt to three AI models at once. Compare real speed, tokens, and
            cost ($0.0000), then vote for the winner to power an honest leaderboard.
          </p>
        </section>

        {/* Foundation Design System Showcase Grid */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <Palette className="h-5 w-5 text-accent" />
            <h2 className="text-xl font-bold uppercase tracking-wide">
              1. Foundation Design Tokens & Aesthetics
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Palette & Contrast */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  Palette & Contrast Hierarchy
                </CardTitle>
                <CardDescription>
                  Warm coffee tones with high-contrast rust interactive accents.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between rounded p-2.5 bg-background border border-border text-xs">
                  <span>Base Background</span>
                  <span className="font-mono text-foreground-muted">--background</span>
                </div>
                <div className="flex items-center justify-between rounded p-2.5 bg-surface border border-border text-xs">
                  <span>Surface Card</span>
                  <span className="font-mono text-foreground-muted">--surface</span>
                </div>
                <div className="flex items-center justify-between rounded p-2.5 bg-surface-elevated border border-border text-xs">
                  <span>Elevated Surface</span>
                  <span className="font-mono text-foreground-muted">--surface-elevated</span>
                </div>
                <div className="flex items-center justify-between rounded p-2.5 bg-accent text-accent-foreground text-xs font-semibold">
                  <span>Interactive Rust Accent</span>
                  <span className="font-mono">--accent (No Blue/Purple)</span>
                </div>
              </CardContent>
            </Card>

            {/* Semantic Rules */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-winner" />
                  Strict Semantic Rules
                </CardTitle>
                <CardDescription>
                  Colors have single, dedicated meanings across the entire app.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded p-3 border border-winner-border bg-winner-bg text-winner text-xs flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Trophy className="h-4 w-4" /> Winner Green
                  </span>
                  <span>Strictly marks winners</span>
                </div>
                <div className="rounded p-3 border border-error-border bg-error-bg text-error text-xs flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" /> Error Red
                  </span>
                  <span>Strictly marks errors</span>
                </div>
                <div className="rounded p-3 border border-accent/30 bg-accent-subtle text-accent text-xs flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Zap className="h-4 w-4" /> Rust Interactive
                  </span>
                  <span>Strictly interactive controls</span>
                </div>
                <div className="rounded p-3 bg-surface-elevated border border-border text-foreground-muted text-xs">
                  <span>Zero blue, indigo, or purple across all components.</span>
                </div>
              </CardContent>
            </Card>

            {/* Typography & Buttons */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Type className="h-5 w-5 text-accent" />
                  Typography & Interactive Elements
                </CardTitle>
                <CardDescription>
                  Roboto Condensed with full keyboard focus visibility.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <p className="text-xs text-foreground-muted uppercase tracking-wider">Font Weights:</p>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className="font-light">Light 300</span>
                    <span className="font-normal">Regular 400</span>
                    <span className="font-medium">Medium 500</span>
                    <span className="font-semibold">Semi 600</span>
                    <span className="font-bold">Bold 700</span>
                  </div>
                </div>
                <div className="pt-2 flex flex-wrap gap-2">
                  <Button size="sm">Rust Primary</Button>
                  <Button size="sm" variant="secondary">Secondary</Button>
                  <Button size="sm" variant="outline">Outline</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Multi-Model Juxtaposed Turn Demo */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              <h2 className="text-xl font-bold uppercase tracking-wide">
                2. Multi-Model Juxtaposition (Core Loop Turn)
              </h2>
            </div>
            <span className="text-xs text-foreground-muted">Turn #1 &bull; 3 Models Parallel</span>
          </div>

          {/* User Prompt Bubble */}
          <div className="rounded-lg border border-border bg-surface-elevated p-4 max-w-3xl">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span className="text-xs font-bold uppercase text-foreground-muted tracking-wider">
                User Prompt
              </span>
            </div>
            <p className="text-sm sm:text-base font-medium text-foreground">
              "{promptText}"
            </p>
          </div>

          {/* 3 Juxtaposed Response Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Card 1: Completed Stream */}
            <Card
              className={`transition-all ${
                selectedWinner === "model-a"
                  ? "border-winner ring-1 ring-winner bg-surface-elevated"
                  : "border-border hover:border-border-subtle"
              }`}
            >
              <CardHeader className="pb-3 border-b border-border/60">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    Llama 3.3 70B
                  </Badge>
                  <Badge variant="outline" className="text-[10px] text-foreground-muted">
                    Ready to Vote
                  </Badge>
                </div>
                <CardTitle className="text-sm font-semibold pt-1 truncate">
                  meta-llama/llama-3.3-70b-instruct:free
                </CardTitle>
              </CardHeader>

              {/* Per-Call Metrics Bar */}
              <div className="grid grid-cols-4 bg-background/60 border-b border-border text-[11px] p-2 text-center">
                <div>
                  <div className="text-foreground-muted flex items-center justify-center gap-1">
                    <Clock className="h-3 w-3 text-accent" /> TTFT
                  </div>
                  <div className="font-mono font-medium">182ms</div>
                </div>
                <div>
                  <div className="text-foreground-muted flex items-center justify-center gap-1">
                    <Zap className="h-3 w-3 text-accent" /> Speed
                  </div>
                  <div className="font-mono font-medium">64.2 t/s</div>
                </div>
                <div>
                  <div className="text-foreground-muted">Tokens</div>
                  <div className="font-mono font-medium">388</div>
                </div>
                <div>
                  <div className="text-foreground-muted flex items-center justify-center gap-1">
                    <Coins className="h-3 w-3" /> Cost
                  </div>
                  <div className="font-mono font-medium">$0.0000</div>
                </div>
              </div>

              <CardContent className="pt-4 text-xs sm:text-sm space-y-3 font-sans leading-relaxed">
                <p>Here is a pure, immutable TypeScript function:</p>
                <pre className="p-3 rounded bg-background border border-border text-xs font-mono overflow-x-auto text-foreground">
{`export const computeThroughput = (
  tokens: number,
  durationMs: number
): number => {
  if (durationMs <= 0) return 0;
  return Number(((tokens / durationMs) * 1000).toFixed(2));
};`}
                </pre>
                <p className="text-xs text-foreground-muted">
                  Pure calculation with zero external side effects and immutable return.
                </p>
              </CardContent>

              <CardFooter className="pt-2">
                <Button
                  variant={selectedWinner === "model-a" ? "winner" : "default"}
                  size="sm"
                  className="w-full text-xs font-semibold"
                  onClick={() => setSelectedWinner("model-a")}
                >
                  {selectedWinner === "model-a" ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Selected as Best
                    </>
                  ) : (
                    "Vote as Best"
                  )}
                </Button>
              </CardFooter>
            </Card>

            {/* Card 2: Winner State */}
            <Card className="border-2 border-winner shadow-md bg-surface-elevated relative">
              <div className="absolute -top-3 left-4">
                <Badge variant="winner" className="flex items-center gap-1 text-[11px] shadow-xs">
                  <Trophy className="h-3.5 w-3.5" /> CURRENT WINNER
                </Badge>
              </div>

              <CardHeader className="pb-3 pt-5 border-b border-border/60">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    Gemini 2.0 Flash
                  </Badge>
                  <span className="text-[11px] font-bold text-winner">Won 8 of 10</span>
                </div>
                <CardTitle className="text-sm font-semibold pt-1 truncate text-foreground">
                  google/gemini-2.0-flash-exp:free
                </CardTitle>

                {/* Win Rate Progress Bar */}
                <div className="w-full bg-border rounded-full h-1.5 mt-2 overflow-hidden">
                  <div className="bg-winner h-full rounded-full w-[80%]" />
                </div>
              </CardHeader>

              {/* Per-Call Metrics Bar */}
              <div className="grid grid-cols-4 bg-background/60 border-b border-border text-[11px] p-2 text-center">
                <div>
                  <div className="text-foreground-muted flex items-center justify-center gap-1">
                    <Clock className="h-3 w-3 text-accent" /> TTFT
                  </div>
                  <div className="font-mono font-medium text-winner">118ms</div>
                </div>
                <div>
                  <div className="text-foreground-muted flex items-center justify-center gap-1">
                    <Zap className="h-3 w-3 text-accent" /> Speed
                  </div>
                  <div className="font-mono font-medium text-winner">92.5 t/s</div>
                </div>
                <div>
                  <div className="text-foreground-muted">Tokens</div>
                  <div className="font-mono font-medium">340</div>
                </div>
                <div>
                  <div className="text-foreground-muted flex items-center justify-center gap-1">
                    <Coins className="h-3 w-3" /> Cost
                  </div>
                  <div className="font-mono font-medium">$0.0000</div>
                </div>
              </div>

              <CardContent className="pt-4 text-xs sm:text-sm space-y-3 font-sans leading-relaxed">
                <p>Concise functional approach with readonly stream chunks:</p>
                <pre className="p-3 rounded bg-background border border-border text-xs font-mono overflow-x-auto text-foreground">
{`interface StreamChunk {
  readonly timestamp: number;
  readonly tokenCount: number;
}

export const calcThroughput = (
  chunks: readonly StreamChunk[]
): number => {
  if (chunks.length < 2) return 0;
  const elapsed = chunks[chunks.length - 1].timestamp - chunks[0].timestamp;
  const total = chunks.reduce((acc, c) => acc + c.tokenCount, 0);
  return elapsed > 0 ? (total / elapsed) * 1000 : 0;
};`}
                </pre>
              </CardContent>

              <CardFooter className="pt-2">
                <Button
                  variant="winner"
                  size="sm"
                  className="w-full text-xs font-semibold shadow-xs"
                  onClick={() => setSelectedWinner("model-b")}
                >
                  <CheckCircle2 className="h-4 w-4" /> Voted as Best Model
                </Button>
              </CardFooter>
            </Card>

            {/* Card 3: Resilient Error State (Never raw provider error) */}
            <Card className="border border-error-border bg-surface">
              <CardHeader className="pb-3 border-b border-border/60">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-[11px]">
                    Mistral Small 24B
                  </Badge>
                  <Badge variant="error" className="text-[10px]">
                    Provider Timeout
                  </Badge>
                </div>
                <CardTitle className="text-sm font-semibold pt-1 truncate text-foreground-muted">
                  mistralai/mistral-small-24b:free
                </CardTitle>
              </CardHeader>

              {/* Per-Call Metrics Bar */}
              <div className="grid grid-cols-4 bg-background/60 border-b border-border text-[11px] p-2 text-center text-foreground-muted">
                <div>
                  <div className="text-foreground-muted">TTFT</div>
                  <div className="font-mono">—</div>
                </div>
                <div>
                  <div className="text-foreground-muted">Speed</div>
                  <div className="font-mono">—</div>
                </div>
                <div>
                  <div className="text-foreground-muted">Tokens</div>
                  <div className="font-mono">0</div>
                </div>
                <div>
                  <div className="text-foreground-muted">Cost</div>
                  <div className="font-mono">$0.0000</div>
                </div>
              </div>

              <CardContent className="pt-6 pb-6 text-center space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error-bg text-error">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-sm text-foreground">
                    Temporary Upstream Timeout
                  </p>
                  <p className="text-xs text-foreground-muted max-w-xs mx-auto">
                    The model provider did not respond in time. The other models continued uninterrupted.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs border-error-border text-error hover:bg-error-bg"
                  onClick={() => alert("Retrying stream for Mistral Small...")}
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1" /> Retry Mistral Only
                </Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* Prompt Input & Model Chips Bar */}
        <section className="rounded-lg border border-border bg-surface p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground-muted">
              Active Models (Max 3)
            </span>
            <span className="text-xs text-foreground-muted">
              {selectedModels.length}/3 Models Selected
            </span>
          </div>

          {/* Model Chips */}
          <div className="flex flex-wrap gap-2">
            {selectedModels.map((model) => (
              <div
                key={model}
                className="flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-3 py-1.5 text-xs font-mono"
              >
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="truncate max-w-[200px]">{model.split("/")[1] || model}</span>
                <button
                  type="button"
                  onClick={() => removeModel(model)}
                  className="text-foreground-muted hover:text-error ml-1 p-0.5 rounded focus:outline-none"
                  aria-label={`Remove ${model}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Prompt Form */}
          <div className="flex gap-2">
            <input
              type="text"
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              placeholder="Type a prompt to juxtapose across selected models..."
              className="flex-1 rounded-md border border-border bg-background px-4 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button size="default" className="font-semibold shrink-0">
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Juxtapose</span>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface/50 py-6 text-center text-xs text-foreground-muted mt-16">
        <p>LLM Realm &bull; Free-Tier AI Model Benchmark & Comparison Arena</p>
      </footer>
    </div>
  );
}