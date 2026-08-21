"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

export default function Home() {
  useEffect(() => {
    posthog.capture("homepage_viewed");
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      LLM Realm
    </div>
  );
}
