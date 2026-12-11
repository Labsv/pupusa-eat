import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Ícono "Pupusas" del Figma (public/brand/pupusas.svg). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/pupusas.svg"
      alt=""
      width={64}
      height={64}
      aria-hidden="true"
      className={cn("size-8", className)}
    />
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
