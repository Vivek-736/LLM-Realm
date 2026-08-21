import arcjet, {
  shield,
  detectBot,
  detectPromptInjection,
  tokenBucket,
  type ArcjetDecision,
} from "@arcjet/next";

const arcjetKey = process.env.ARCJET_KEY;

if (!arcjetKey) {
  throw new Error("Missing required environment variable: ARCJET_KEY");
}

/**
 * Base Arcjet security client.
 * Configured with Shield (WAF protection against common web attacks)
 * and Bot Detection (blocks automated bot traffic).
 */
export const aj = arcjet({
  key: arcjetKey,
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({
      mode: "LIVE",
      allow: [],
    }),
  ],
});

/**
 * Route-specific Arcjet security client for model streaming endpoints.
 * Protects against prompt injection attacks and applies per-user token bucket rate limiting.
 */
export const modelStreamSecurity = aj
  .withRule(
    detectPromptInjection({
      mode: "LIVE",
    })
  )
  .withRule(
    tokenBucket({
      mode: "LIVE",
      characteristics: ["userId"],
      refillRate: 10,
      interval: 60,
      capacity: 30,
    })
  );

export type { ArcjetDecision };
