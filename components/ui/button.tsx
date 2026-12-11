import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "brand" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  // Botón oscuro (Registrarme, Guardar cambios). Deshabilitado = gris.
  primary: "bg-ink text-white hover:bg-ink/90 disabled:bg-disabled disabled:hover:bg-disabled",
  brand: "bg-brand text-white hover:bg-brand-hover disabled:bg-disabled",
  // Borde oscuro sobre blanco (Iniciar sesión, Ver mi ficha, Ajustar en el mapa).
  outline:
    "border border-ink/70 bg-white text-navy hover:bg-background disabled:border-line disabled:text-muted",
  // Texto sin caja (Copiar el horario del lunes a todos, Ver los 6 días).
  ghost: "text-navy hover:bg-ink/5 disabled:text-muted",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-[15px]",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        "disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
