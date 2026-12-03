import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        green: "bg-success-bg text-success before:size-1.5 before:rounded-full before:bg-current",
        yellow: "bg-warning-bg text-warning before:size-1.5 before:rounded-full before:bg-current",
        red: "bg-danger-bg text-danger before:size-1.5 before:rounded-full before:bg-current",
        blue: "bg-info-bg text-info before:size-1.5 before:rounded-full before:bg-current",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

export function Badge({ className, tone, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
