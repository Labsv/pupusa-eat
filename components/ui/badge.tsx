import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant = "brand" | "neutral";

const variants: Record<BadgeVariant, string> = {
  // "Registro gratuito", "Pupusería", "Solo pupuserías": naranja oscuro sobre fondo crema (#fff7ed / #9a3412).
  brand: "border-orange-800/50 bg-orange-50 text-orange-800",
  // "Opcional": verde grisáceo con borde oscuro.
  neutral: "border-ink bg-[#e4e7d8] text-ink",
};

export function Badge({
  variant = "brand",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
