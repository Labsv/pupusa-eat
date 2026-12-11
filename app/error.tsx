"use client";

export default function Error({
  error,
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center font-sans">
      <h1 className="text-xl font-semibold text-zinc-900">No pudimos cargar el mapa</h1>
      <p className="max-w-md text-sm text-zinc-600">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="h-10 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Intentar de nuevo
      </button>
    </main>
  );
}
