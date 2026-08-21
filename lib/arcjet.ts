import arcjet, { shield, detectBot, tokenBucket } from "@arcjet/next";

export const aj = process.env.ARCJET_KEY
  ? arcjet({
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
    })
  : null;