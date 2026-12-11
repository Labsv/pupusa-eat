import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SearchIcon } from "@/components/ui/icons";

/** Encabezado de "Público · Mapa": logo, buscador, navegación y CTA para dueños. */
export function MapaHeader({
  busqueda,
  onBusqueda,
}: {
  busqueda: string;
  onBusqueda: (valor: string) => void;
}) {
  return (
    <header className="relative z-10 flex shrink-0 items-center gap-3 border-b border-[#dad9d4] bg-white px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0/0.3),0_1px_3px_1px_rgb(0_0_0/0.15)] sm:gap-6 sm:px-6">
      <Logo className="shrink-0 [&>span]:hidden sm:[&>span]:inline" />

      <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-ink/75 bg-white px-3 focus-within:ring-2 focus-within:ring-ink/15 md:w-120 md:flex-none">
        <SearchIcon className="size-4.5 shrink-0 text-slate-500" />
        <span className="sr-only">Buscar</span>
        <input
          type="search"
          value={busqueda}
          onChange={(e) => onBusqueda(e.target.value)}
          placeholder="Buscar pupuserías, comedores o colonias"
          className="min-w-0 flex-1 bg-transparent text-sm leading-6 text-ink outline-none placeholder:text-ink/80"
        />
      </label>

      <span className="hidden flex-1 md:block" aria-hidden="true" />

      <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
        <Link href="/" aria-current="page" className="text-sm font-medium leading-6 text-ink">
          Mapa
        </Link>
        <Link href="/directorio" className="text-sm font-medium leading-6 text-ink/70 hover:text-ink">
          Directorio
        </Link>
        <Link
          href="/registro"
          className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Registra tu negocio
        </Link>
      </nav>
    </header>
  );
}
