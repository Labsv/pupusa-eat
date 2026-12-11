import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Texto o contenido junto a la casilla. */
  children?: ReactNode;
};

/** Casilla con etiqueta clicable. Acepta todas las props de <input> (name, checked, onChange, required…). */
export function Checkbox({ children, className, ...props }: CheckboxProps) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-sm text-foreground", className)}>
      <span className="relative inline-flex size-4 shrink-0">
        <input type="checkbox" className="peer sr-only" {...props} />
        <span className="absolute inset-0 rounded-[3px] border border-ink/70 bg-white transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand peer-disabled:opacity-50" />
        <CheckIcon className="absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} />
      </span>
      {children}
    </label>
  );
}
