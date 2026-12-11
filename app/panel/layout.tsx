import { cookies } from "next/headers";
import { signOut } from "@/app/login/actions";
import { Logo } from "@/components/brand/logo";
import { LogOutIcon } from "@/components/panel/nav-icons";
import { SidebarNav } from "@/components/panel/sidebar-nav";
import { createClient } from "@/utils/supabase/server";

// TODO(supabase): el nombre del negocio saldrá de la tabla de negocios del dueño, y el panel
// deberá exigir sesión (hoy solo hay UI, sin datos que proteger). Mientras tanto, sin sesión
// se muestran los datos de ejemplo del diseño.
const NEGOCIO = "Pupusería La Esquinita";
const NOMBRE_EJEMPLO = "María José H.";

function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join("")
    .toUpperCase();
}

export default async function PanelLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = createClient(await cookies());
  const { data } = await supabase.auth.getClaims();
  const meta = data?.claims?.user_metadata as { full_name?: string; name?: string } | undefined;
  const nombre = meta?.full_name ?? meta?.name ?? (data?.claims?.email as string | undefined) ?? NOMBRE_EJEMPLO;

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-[18px] border-b border-line bg-surface p-3 md:sticky md:top-0 md:h-dvh md:w-62 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-3 pt-1">
          <Logo />
          <span className="inline-flex h-[26px] items-center rounded-full border border-ink/70 bg-[#e8e9da] px-2.5 text-xs font-medium text-ink">
            Dueño
          </span>
        </div>

        <SidebarNav />

        <div className="flex items-center gap-2.5 px-2 pb-5 md:mt-auto">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#66665a] text-sm font-medium text-white"
          >
            {iniciales(nombre)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{nombre}</p>
            <p className="truncate text-[11px] text-muted">{NEGOCIO}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Cerrar sesión"
              className="inline-flex size-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <LogOutIcon className="size-5" />
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <div className="max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
