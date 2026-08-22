import { NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { aj } from "@/lib/arcjet";
import { getPostHogServer } from "@/lib/posthog-server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  let firstTokenTime: number | null = null;
  let accumulatedText = "";
  let tokenCount = 0;

  try {
    const { userId } = await auth();

    // 1. Arcjet Rate Limit & Injection Shield
    if (aj) {
      try {
        const decision = await aj.protect(req, {
          requested: 1,
        });
        if (decision.isDenied()) {
          if (decision.reason.isRateLimit()) {
            return new Response(
              JSON.stringify({ error: "Rate limit reached. Please wait a moment before sending more prompts." }),
              { status: 429, headers: { "Content-Type": "application/json" } }
            );
          }
          if (decision.reason.isBot()) {
            return new Response(
              JSON.stringify({ error: "Automated bot traffic detected." }),
              { status: 403, headers: { "Content-Type": "application/json" } }
            );
          }
          if (decision.reason.isShield()) {
            return new Response(
              JSON.stringify({ error: "Prompt was flagged by security shield." }),
              { status: 400, headers: { "Content-Type": "application/json" } }
            );
          }
          return new Response(
            JSON.stringify({ error: "Request blocked by security guard." }),
            { status: 403, headers: { "Content-Type": "application/json" } }
          );
        }
      } catch (arcjetErr) {
        console.warn("Arcjet check bypassed due to internal error:", arcjetErr);
      }
    }

    // 2. Parse Request Body
    const body = await req.json();
    const { prompt, modelId, turnId, messages = [] } = body;

    if (!prompt || !modelId) {
      return new Response(
        JSON.stringify({ error: "Missing prompt or modelId" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error("Missing OPENROUTER_API_KEY environment variable in production");
      return new Response(
        JSON.stringify({ error: "OPENROUTER_API_KEY is not configured in Vercel environment variables." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // 3. Clean and format message history
    const validMessages = Array.isArray(messages)
      ? messages
          .filter((m: { role?: string; content?: string }) => m && typeof m.content === "string" && m.content.trim())
          .map((m: { role?: string; content: string }) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content.trim(),
          }))
      : [];

    const conversationMessages = [
      ...validMessages,
      { role: "user", content: prompt.trim() },
    ];

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://llm-realm.vercel.app";

    // 4. Dispatch Stream to OpenRouter, retrying transient free-tier rate limits
    const MAX_ATTEMPTS = 3;
    let openRouterRes: Response;
    let attempt = 0;
    while (true) {
      attempt += 1;
      openRouterRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": appUrl,
          "X-Title": "LLM Realm",
        },
        body: JSON.stringify({
          model: modelId,
          messages: conversationMessages,
          stream: true,
        }),
      });

      if (openRouterRes.status !== 429 || attempt >= MAX_ATTEMPTS) break;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }

    if (!openRouterRes.ok) {
      const status = openRouterRes.status;
      const errorText = await openRouterRes.text();
      console.error(`OpenRouter error for ${modelId} (${status}):`, errorText);

      let humanMsg: string;
      if (status === 429) {
        humanMsg = "This free model is busy right now. Please wait a few seconds and retry, or pick another model.";
      } else if (status === 404) {
        humanMsg = "This model is not available on the free tier. Please choose another model.";
      } else {
        humanMsg = "The model provider had a temporary issue. Please retry.";
      }

      // Track failure in PostHog
      try {
        getPostHogServer().capture({
          distinctId: userId || "anonymous",
          event: "model_stream_failed",
          properties: {
            modelId,
            status,
            error: humanMsg,
          },
        });
      } catch {
        // Observability non-fatal
      }

      return new Response(
        JSON.stringify({ error: humanMsg }),
        { status, headers: { "Content-Type": "application/json" } }
      );
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    // 5. Transform Stream to SSE
    const readableStream = new ReadableStream({
      async start(controller) {
        const reader = openRouterRes.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || trimmed.startsWith(":")) continue;

              if (trimmed === "data: [DONE]") {
                continue;
              }

              if (trimmed.startsWith("data: ")) {
                try {
                  const json = JSON.parse(trimmed.slice(6));
                  const deltaContent = json.choices?.[0]?.delta?.content || "";

                  if (deltaContent) {
                    if (firstTokenTime === null) {
                      firstTokenTime = Date.now();
                    }
                    accumulatedText += deltaContent;
                    tokenCount += 1;

                    controller.enqueue(
                      encoder.encode(
                        `event: chunk\ndata: ${JSON.stringify({
                          content: deltaContent,
                          tokenCount,
                        })}\n\n`
                      )
                    );
                  }
                } catch {
                  // Partial chunk in buffer
                }
              }
            }
          }

          // Compute Final Performance Metrics
          const endTime = Date.now();
          const ttftMs = firstTokenTime ? firstTokenTime - startTime : endTime - startTime;
          const totalDurationSec = Math.max(0.1, (endTime - startTime) / 1000);
          const tokensPerSec = Number((tokenCount / totalDurationSec).toFixed(1));

          // 6. Persist to Prisma DB if turnId is provided
          if (turnId && !turnId.startsWith("temp_")) {
            try {
              await prisma.modelMessage.create({
                data: {
                  turnId,
                  modelId,
                  content: accumulatedText,
                  ttftMs,
                  tokensPerSec,
                  totalTokens: tokenCount,
                  status: "COMPLETED",
                },
              });
            } catch (dbErr) {
              console.error("Failed to persist model message:", dbErr);
            }
          }

          // 7. PostHog LLM Telemetry
          try {
            getPostHogServer().capture({
              distinctId: userId || "anonymous",
              event: "model_stream_completed",
              properties: {
                modelId,
                ttftMs,
                tokensPerSec,
                totalTokens: tokenCount,
                durationMs: endTime - startTime,
                cost: 0,
              },
            });
          } catch {
            // Observability non-fatal
          }

          controller.enqueue(
            encoder.encode(
              `event: done\ndata: ${JSON.stringify({
                ttftMs,
                tokensPerSec,
                totalTokens: tokenCount,
                cost: "$0.0000",
              })}\n\n`
            )
          );

          controller.close();
        } catch (streamErr) {
          console.error("Stream interrupted:", streamErr);
          controller.enqueue(
            encoder.encode(
              `event: error\ndata: ${JSON.stringify({
                message: "Stream connection closed unexpectedly.",
              })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err: any) {
    console.error("Stream route exception:", err);
    return new Response(
      JSON.stringify({
        error: "A temporary error occurred while processing the stream.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}