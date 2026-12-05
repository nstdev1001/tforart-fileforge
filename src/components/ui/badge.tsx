import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
  {
    variants: {
      variant: {
        default: "border-brand/25 bg-brand/15 text-brand",
        neutral: "border-border bg-muted text-muted-foreground",
        success: "border-brand/25 bg-brand/12 text-brand",
        warning: "border-dashed border-foreground/30 bg-muted text-foreground/85",
        danger: "border-foreground/45 bg-foreground/15 text-foreground",
        info: "border-brand/20 bg-brand/10 text-brand",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

