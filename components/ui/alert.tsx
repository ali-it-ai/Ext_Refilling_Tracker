import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = {
  info: "bg-info-bg text-info border-info/25",
  success: "bg-success-bg text-success border-success/25",
  warning: "bg-warning-bg text-warning border-warning/25",
  danger: "bg-danger-bg text-danger border-danger/25",
};

export function Alert({ tone = "info", className, ...props }: ComponentProps<"div"> & { tone?: keyof typeof tones }) {
  return <div role="status" className={cn("rounded-lg border px-4 py-3 text-sm", tones[tone], className)} {...props} />;
}
