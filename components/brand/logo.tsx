import Link from "next/link";
import { cn } from "@/lib/cn";

/** Marca provisional: tres pupusas apiladas + "pupusa.eat". Reemplazar por el SVG del Figma. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden="true">
      <g fill="#f3dfae" stroke="#6b4f2a" strokeWidth="1.4">
        <ellipse cx="16" cy="23" rx="12" ry="5.2" />
        <ellipse cx="16" cy="17" rx="12" ry="5.2" />
        <ellipse cx="16" cy="11" rx="12" ry="5.2" />
      </g>
      <g fill="#c98a3b">
        <circle cx="11" cy="10.5" r="1" />
        <circle cx="17" cy="12" r="1" />
        <circle cx="21" cy="9.5" r="0.9" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 text-xl font-bold tracking-tight", className)}>
      <LogoMark />
      <span className="text-navy">
        pupusa<span className="text-accent">.eat</span>
      </span>
    </Link>
  );
}
