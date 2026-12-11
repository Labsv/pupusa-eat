import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "./icons";
import { controlClass } from "./input";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  /** Ícono a la izquierda (p. ej. <ClockIcon /> en los selectores de hora). */
  icon?: ReactNode;
  /** Clases del contenedor (ancho, márgenes). `className` va al <select>. */
  wrapperClassName?: string;
};

/** <select> nativo con el estilo del diseño (flecha a la derecha). Pasa <option> como children. */
export function Select({ icon, wrapperClassName, className, children, ...props }: SelectProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      {icon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy/70 [&>svg]:size-4">
          {icon}
        </span>
      )}
      <select
        className={cn(controlClass, "h-10 cursor-pointer appearance-none pr-9", icon ? "pl-9" : null, className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}
