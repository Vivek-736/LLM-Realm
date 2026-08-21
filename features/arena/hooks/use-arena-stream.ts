"use client";

import { useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import posthog from "posthog-js";

export interface StreamModelState {
  readonly modelId: string;
  readonly status: "idle" | "streaming" | "completed" | "error";
  readonly content: string;
  readonly ttftMs: number;
  readonly tokensPerSec: number;
  readonly totalTokens: number;
  readonly cost: string;
  readonly errorMessage?: string;
}

export interface ArenaTurn {
  readonly id: string;
  readonly prompt: string;
  readonly turnIndex: number;
  readonly responses: Record<string, StreamModelState>;
  readonly winnerId?: string | null;
}

export interface UseArenaStreamReturn {
  readonly isGenerating: boolean;
  readonly activeThreadId: string | null;
  readonly turns: readonly ArenaTurn[];
  readonly currentTurnId: string | null;
  readonly currentTurnResponses: Record<string, StreamModelState>;
  readonly startStreams: (prompt: string, modelIds: readonly string[]) => Promise<void>;
  readonly retrySingleModel: (turnId: string, modelId: string, prompt: string) => Promise<void>;
  readonly castVote: (turnId: string, modelId: string) => Promise<void>;
  readonly resetChat: () => void;
}

export function useArenaStream(initialThreadId?: string | null, initialTurns: readonly ArenaTurn[] = []): UseArenaStreamReturn {
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(initialThreadId || null);
  const [turns, setTurns] = useState<readonly ArenaTurn[]>(initialTurns);
  const [currentTurnId, setCurrentTurnId] = useState<string | null>(null);

  const abortControllersRef = useRef<Record<string, AbortController>>({});

  const resetChat = useCallback(() => {
    setActiveThreadId(null);
    setTurns([]);
    setCurrentTurnId(null);
    setIsGenerating(false);
  }, []);

  const streamSingleModel = async (
    modelId: string,
    prompt: string,
    turnId: string,
    historyMessages: readonly { role: string; content: string }[]
  ) => {
    const abortController = new AbortController();
    abortControllersRef.current[`${turnId}_${modelId}`] = abortController;

    const startTime = performance.now();
    let firstTokenLogged = false;

    // Set initial model state inside turn
    setTurns((prevTurns) =>
      prevTurns.map((t) => {
        if (t.id !== turnId) return t;
        return {
          ...t,
          responses: {
            ...t.responses,
            [modelId]: {
              modelId,
              status: "streaming",
              content: "",
              ttftMs: 0,
              tokensPerSec: 0,
              totalTokens: 0,
              cost: "$0.0000",
            },
          },
        };
      })
    );

    try {
      const response = await fetch("/api/models/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          modelId,
          turnId,
          messages: historyMessages,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        const errMsg = errorJson.error || "The model provider encountered an issue.";
        setTurns((prevTurns) =>
          prevTurns.map((t) => {
            if (t.id !== turnId) return t;
            return {
              ...t,
              responses: {
                ...t.responses,
                [modelId]: {
                  ...(t.responses[modelId] || {
                    modelId,
                    content: "",
                    ttftMs: 0,
                    tokensPerSec: 0,
                    totalTokens: 0,
                    cost: "$0.0000",
                  }),
                  status: "error",
                  errorMessage: errMsg,
                },
              },
            };
          })
        );
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Stream response body unavailable");

      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedText = "";
      let tokenCounter = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const block of lines) {
          if (!block.trim()) continue;

          let eventType = "message";
          let dataStr = "";

          for (const line of block.split("\n")) {
            if (line.startsWith("event: ")) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith("data: ")) {
              dataStr = line.slice(6).trim();
            }
          }

          if (!dataStr) continue;

          try {
            const data = JSON.parse(dataStr);

            if (eventType === "chunk") {
              if (!firstTokenLogged) {
                firstTokenLogged = true;
                const ttft = Math.round(performance.now() - startTime);
                setTurns((prevTurns) =>
                  prevTurns.map((t) => {
                    if (t.id !== turnId) return t;
                    const prevModel = t.responses[modelId];
                    return {
                      ...t,
                      responses: {
                        ...t.responses,
                        [modelId]: {
                          ...(prevModel || {
                            modelId,
                            status: "streaming",
                            content: "",
                            tokensPerSec: 0,
                            totalTokens: 0,
                            cost: "$0.0000",
                          }),
                          ttftMs: ttft,
                        },
                      },
                    };
                  })
                );
              }

              accumulatedText += data.content || "";
              tokenCounter += 1;

              const elapsedSec = Math.max(0.1, (performance.now() - startTime) / 1000);
              const speed = Number((tokenCounter / elapsedSec).toFixed(1));

              setTurns((prevTurns) =>
                prevTurns.map((t) => {
                  if (t.id !== turnId) return t;
                  const prevModel = t.responses[modelId];
                  return {
                    ...t,
                    responses: {
                      ...t.responses,
                      [modelId]: {
                        ...(prevModel || {
                          modelId,
                          status: "streaming",
                          ttftMs: 0,
                          cost: "$0.0000",
                        }),
                        content: accumulatedText,
                        totalTokens: tokenCounter,
                        tokensPerSec: speed,
                      },
                    },
                  };
                })
              );
            } else if (eventType === "done") {
              setTurns((prevTurns) =>
                prevTurns.map((t) => {
                  if (t.id !== turnId) return t;
                  const prevModel = t.responses[modelId];
                  return {
                    ...t,
                    responses: {
                      ...t.responses,
                      [modelId]: {
                        ...(prevModel || {
                          modelId,
                          content: accumulatedText,
                          cost: "$0.0000",
                        }),
                        status: "completed",
                        ttftMs: data.ttftMs || prevModel?.ttftMs || Math.round(performance.now() - startTime),
                        tokensPerSec: data.tokensPerSec || prevModel?.tokensPerSec || 0,
                        totalTokens: data.totalTokens || tokenCounter,
                        cost: "$0.0000",
                      },
                    },
                  };
                })
              );
            } else if (eventType === "error") {
              setTurns((prevTurns) =>
                prevTurns.map((t) => {
                  if (t.id !== turnId) return t;
                  const prevModel = t.responses[modelId];
                  return {
                    ...t,
                    responses: {
                      ...t.responses,
                      [modelId]: {
                        ...(prevModel || {
                          modelId,
                          content: accumulatedText,
                          ttftMs: 0,
                          tokensPerSec: 0,
                          totalTokens: tokenCounter,
                          cost: "$0.0000",
                        }),
                        status: "error",
                        errorMessage: data.message || "Model provider error.",
                      },
                    },
                  };
                })
              );
            }
          } catch {
            // Buffer parse
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") return;
      setTurns((prevTurns) =>
        prevTurns.map((t) => {
          if (t.id !== turnId) return t;
          const prevModel = t.responses[modelId];
          return {
            ...t,
            responses: {
              ...t.responses,
              [modelId]: {
                ...(prevModel || {
                  modelId,
                  content: "",
                  ttftMs: 0,
                  tokensPerSec: 0,
                  totalTokens: 0,
                  cost: "$0.0000",
                }),
                status: "error",
                errorMessage: "Network connection was interrupted.",
              },
            },
          };
        })
      );
    }
  };

  const startStreams = useCallback(async (prompt: string, modelIds: readonly string[]) => {
    setIsGenerating(true);

    // 1. Initialize Turn in Prisma
    let turnId: string = `temp_${Date.now()}`;
    let threadId: string | null = activeThreadId;

    try {
      const turnRes = await fetch("/api/threads/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, threadId: activeThreadId }),
      });
      if (turnRes.ok) {
        const turnData = await turnRes.json();
        turnId = turnData.turnId;
        threadId = turnData.threadId;
        setActiveThreadId(turnData.threadId);
        setCurrentTurnId(turnData.turnId);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("arena:thread-updated"));
        }
      }
    } catch (e) {
      console.error("Turn creation error:", e);
    }

    // 2. Append new Turn to state
    const initialResponses: Record<string, StreamModelState> = {};
    modelIds.forEach((id) => {
      initialResponses[id] = {
        modelId: id,
        status: "streaming",
        content: "",
        ttftMs: 0,
        tokensPerSec: 0,
        totalTokens: 0,
        cost: "$0.0000",
      };
    });

    const newTurn: ArenaTurn = {
      id: turnId,
      prompt,
      turnIndex: turns.length + 1,
      responses: initialResponses,
      winnerId: null,
    };

    setTurns((prev) => [...prev, newTurn]);

    // 3. Collect per-model conversation history from previous turns
    const promises = modelIds.map((modelId) => {
      const history: { role: string; content: string }[] = [];
      for (const t of turns) {
        if (t.prompt) {
          history.push({ role: "user", content: t.prompt });
        }
        const prevResp = t.responses[modelId]?.content;
        if (prevResp) {
          history.push({ role: "assistant", content: prevResp });
        }
      }
      return streamSingleModel(modelId, prompt, turnId, history);
    });

    await Promise.allSettled(promises);
    setIsGenerating(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("arena:thread-updated"));
    }
  }, [activeThreadId, turns]);

  const retrySingleModel = useCallback(async (turnId: string, modelId: string, prompt: string) => {
    toast.info(`Retrying ${modelId.split("/")[1] || modelId}...`);
    // Find history prior to this turn
    const turnIdx = turns.findIndex((t) => t.id === turnId);
    const prevTurns = turnIdx > 0 ? turns.slice(0, turnIdx) : [];
    const history: { role: string; content: string }[] = [];
    for (const t of prevTurns) {
      if (t.prompt) history.push({ role: "user", content: t.prompt });
      const resp = t.responses[modelId]?.content;
      if (resp) history.push({ role: "assistant", content: resp });
    }
    await streamSingleModel(modelId, prompt, turnId, history);
  }, [turns]);

  const castVote = useCallback(async (turnId: string, modelId: string) => {
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          turnId,
          selectedModelId: modelId,
        }),
      });

      if (res.ok) {
        setTurns((prev) =>
          prev.map((t) => (t.id === turnId ? { ...t, winnerId: modelId } : t))
        );
        toast.success("Winner recorded in leaderboard");
        posthog.capture("vote_submitted", { modelId, turnId });
      } else {
        const errJson = await res.json().catch(() => ({}));
        toast.error(errJson.error || "Failed to record vote.");
      }
    } catch {
      toast.error("Network error while recording vote.");
    }
  }, []);

  const currentTurn = turns[turns.length - 1];
  const currentTurnResponses = currentTurn?.responses || {};

  return {
    isGenerating,
    activeThreadId,
    turns,
    currentTurnId,
    currentTurnResponses,
    startStreams,
    retrySingleModel,
    castVote,
    resetChat,
  };
}