import { cn } from "@/lib/cn";
import type { Dieta } from "./tipos";

const colores: Record<Dieta, string> = {
  vegetariano: "text-success",
  "no-vegetariano": "text-red-600",
  huevo: "text-accent",
};

/** Marca de dieta: cuadrado con contorno y punto central (verde, rojo o naranja). Decorativa. */
export function DietaIcono({ dieta, className }: { dieta: Dieta; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-4 shrink-0", colores[dieta], className)} aria-hidden="true">
      <rect x="1" y="1" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="3.5" fill="currentColor" />
    </svg>
  );
}
