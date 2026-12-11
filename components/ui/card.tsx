import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Tarjeta blanca con borde suave y sombra. Padding 24px. */
export function Card({
  as: Tag = "section",
  className,
  children,
  ...props
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  return (
    <Tag
      className={cn("rounded-card border border-line bg-surface p-5 shadow-card sm:p-6", className)}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Título + descripción de una tarjeta. `aside` va alineado a la derecha (p. ej. un <Badge>). */
export function CardHeader({
  title,
  description,
  aside,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-5 flex items-start justify-between gap-3", className)}>
      <div>
        <h2 className="text-lg font-semibold leading-snug text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {aside}
    </header>
  );
}
