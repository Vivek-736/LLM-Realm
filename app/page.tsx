"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

export default function Home() {
  useEffect(() => {
    // Top-of-funnel event: user has landed on the LLM Realm homepage
    posthog.capture("homepage_viewed");
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      LLM Realm
    </div>
  );
}