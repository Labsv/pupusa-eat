import { PupusaMap } from "./components/pupusa-map";

export default function Home() {
  // The Maps JavaScript API loads in the browser, so the key reaches the client
  // either way. Restrict it by HTTP referrer in Google Cloud Console.
  const apiKey = process.env.GOOGLE_MAPS_KEY;

  if (!apiKey) {
    return (
      <main className="flex flex-1 items-center justify-center p-8 font-sans">
        <p role="alert" className="text-zinc-600 dark:text-zinc-400">
          Falta la variable <code>GOOGLE_MAPS_KEY</code> en el entorno.
        </p>
      </main>
    );
  }

  return (
    <main className="relative flex h-dvh flex-col font-sans">
      <PupusaMap apiKey={apiKey} />
    </main>
  );
}
