import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-surface-elevated text-foreground border border-border",
        accent:
          "border-transparent bg-accent text-accent-foreground",
        subtleAccent:
          "border-accent/30 bg-accent-subtle text-accent border",
        winner:
          "border-winner-border bg-winner-bg text-winner border font-bold",
        error:
          "border-error-border bg-error-bg text-error border",
        outline:
          "border-border text-foreground border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
