"use client";

import * as React from "react";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-surface-elevated group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-xl group-[.toaster]:rounded-lg text-xs font-sans",
          description: "group-[.toast]:text-foreground-muted text-[11px]",
          actionButton:
            "group-[.toast]:bg-accent group-[.toast]:text-accent-foreground font-semibold text-xs",
          cancelButton:
            "group-[.toast]:bg-surface-hover group-[.toast]:text-foreground-muted text-xs",
          error:
            "group-[.toaster]:border-error-border group-[.toaster]:bg-surface-elevated group-[.toaster]:text-foreground",
          success:
            "group-[.toaster]:border-winner-border group-[.toaster]:bg-surface-elevated group-[.toaster]:text-foreground",
          info:
            "group-[.toaster]:border-border group-[.toaster]:bg-surface-elevated group-[.toaster]:text-foreground",
        },
      }}
      {...props}
    />
  );
}
