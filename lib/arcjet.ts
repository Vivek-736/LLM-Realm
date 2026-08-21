import arcjet, { shield, detectBot, tokenBucket } from "@arcjet/next";

if (!process.env.ARCJET_KEY) {
  throw new Error("Missing ARCJET_KEY environment variable");
}

export const aj = arcjet({
  key: process.env.ARCJET_KEY,
  rules: [
    shield({
      mode: "LIVE",
    }),
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),
    tokenBucket({
      mode: "LIVE",
      refillRate: 15,
      interval: 60,
      capacity: 30,
    }),
  ],
});