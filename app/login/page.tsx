import { cookies } from "next/headers";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { signInWithOAuth, signOut } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = createClient(await cookies());
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email as string | undefined;

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 font-sans dark:bg-black">
      <main className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm dark:bg-zinc-900">
        {data?.claims ? (
          <div className="flex flex-col gap-4 text-center">
            <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Sesión iniciada</h1>
            <p className="text-zinc-600 dark:text-zinc-400">{email}</p>
            <Link
              href="/"
              className="flex h-11 items-center justify-center rounded-full bg-foreground px-5 font-medium text-background"
            >
              Ir al inicio
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="h-11 w-full rounded-full border border-black/10 px-5 font-medium dark:border-white/15"
              >
                Cerrar sesión
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <h1 className="text-center text-2xl font-semibold text-black dark:text-zinc-50">
              Iniciar sesión
            </h1>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            )}

            <form action={signInWithOAuth.bind(null, "google")}>
              <button
                type="submit"
                className="h-11 w-full rounded-full border border-black/10 bg-white px-5 font-medium text-black hover:bg-zinc-100 dark:border-white/15"
              >
                Continuar con Google
              </button>
            </form>

            <form action={signInWithOAuth.bind(null, "apple")}>
              <button
                type="submit"
                className="h-11 w-full rounded-full bg-black px-5 font-medium text-white hover:bg-zinc-800 dark:border dark:border-white/15"
              >
                Continuar con Apple
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
