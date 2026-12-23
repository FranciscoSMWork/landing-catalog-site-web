import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = ComponentProps<"span"> & {
  bordered?: boolean;
  /** Fundo branco, para destacar o rótulo sobre a faixa (`bg-band`). */
  onBand?: boolean;
};

export function Badge({ bordered = false, onBand = false, className, ...props }: BadgeProps) {
  return <span className={cn("inline-flex items-center rounded-sm px-2.5 py-1 text-xs font-medium leading-5 text-secondary-foreground", onBand ? "bg-background" : "bg-secondary-surface", bordered && "border border-secondary/30", className)} {...props} />;
}
