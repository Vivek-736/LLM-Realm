"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";

export function UserSync() {
  const { isSignedIn, userId } = useAuth();

  useEffect(() => {
    if (isSignedIn && userId) {
      fetch("/api/auth/sync", {
        method: "POST",
      }).catch((err) => {
        console.error("Failed to sync user to database:", err);
      });
    }
  }, [isSignedIn, userId]);

  return null;
}