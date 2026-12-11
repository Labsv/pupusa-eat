import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, XIcon } from "./icons";

/**
 * Etiqueta roja con "×" para quitarla (Pupusería ×, Delivery propio ×, Quesadillas ×).
 * Si no pasas onRemove, se muestra sin la ×.
 */
export function Chip({
  children,
  onRemove,
  removeLabel,
  className,
}: {
  children: ReactNode;
  onRemove?: () => void;
  /** Texto accesible del botón ×, p. ej. "Quitar Pupusería". */
  removeLabel?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full bg-brand px-3 text-sm font-medium text-white",
        className,
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? "Quitar"}
          className="-mr-1 inline-flex size-4 items-center justify-center rounded-full hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
        >
          <XIcon className="size-3" strokeWidth={2.5} />
        </button>
      )}
    </span>
  );
}

/**
 * Píldora que se activa/desactiva (días de la semana: Lun, Mar…).
 * Seleccionada = roja con ✓; no seleccionada = contorno rojo.
 */
export function TogglePill({
  selected,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        selected
          ? "border-brand bg-brand text-white hover:bg-brand-hover"
          : "border-brand-line bg-white text-brand hover:bg-brand-soft",
        className,
      )}
      {...props}
    >
      {selected && <CheckIcon className="size-4" />}
      {children}
    </button>
  );
}
