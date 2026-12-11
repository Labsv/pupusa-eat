import { PupusaMap } from "./components/pupusa-map";
import { obtenerLugaresMapa } from "./lib/lugares";

export default async function Home() {
  // The Maps JavaScript API loads in the browser, so the key reaches the client
  // either way. Restrict it by HTTP referrer in Google Cloud Console.
  const apiKey = process.env.GOOGLE_MAPS_KEY;
  // Los AdvancedMarker necesitan un Map ID. DEMO_MAP_ID sirve para desarrollo;
  // en producción crea uno en Google Cloud Console y ponlo en GOOGLE_MAPS_MAP_ID.
  const mapId = process.env.GOOGLE_MAPS_MAP_ID ?? "DEMO_MAP_ID";

  if (!apiKey) {
    return (
      <main className="flex flex-1 items-center justify-center p-8 font-sans">
        <p role="alert" className="text-zinc-600 dark:text-zinc-400">
          Falta la variable <code>GOOGLE_MAPS_KEY</code> en el entorno.
        </p>
      </main>
    );
  }

  const lugares = await obtenerLugaresMapa();

  return (
    <main className="relative flex h-dvh flex-col font-sans">
      <PupusaMap apiKey={apiKey} mapId={mapId} lugares={lugares} />
    </main>
  );
}
