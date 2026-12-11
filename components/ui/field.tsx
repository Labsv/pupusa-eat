import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Etiqueta + control + ayuda/error. `htmlFor` debe coincidir con el id del control.
 * Cuando el control sea un grupo (chips, toggles) usa `as="div"` y pasa aria-labelledby tú mismo.
 */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-navy">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-sm text-brand">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-muted">{hint}</p>
      )}
    </div>
  );
}
