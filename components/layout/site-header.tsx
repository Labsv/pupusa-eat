import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const navLink =
  "hidden py-2 text-sm text-navy/70 transition-colors hover:text-navy " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:block";

export function SiteHeader() {
  return (
    <header className="bg-white px-4 shadow-[0_2px_8px_rgb(56_58_43/0.1)] sm:px-6">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between">
        <Logo />
        <nav aria-label="Principal" className="flex items-center gap-6">
          <Link href="/" className={navLink}>
            Mapa
          </Link>
          <Link href="/directorio" className={navLink}>
            Directorio
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-md border border-ink/70 bg-white px-4 text-sm font-medium text-navy transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Iniciar sesión
          </Link>
        </nav>
      </div>
    </header>
  );
}
