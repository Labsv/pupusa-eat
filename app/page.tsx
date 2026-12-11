
'use component';

import { PupusaMap } from "./components/pupusa-map";
import { obtenerLugaresMapa } from "@/lib/lugares";

export default async function Home() {
  // The Maps JavaScript API loads in the browser, so the key reaches the client
  // either way. Restrict it by HTTP referrer in Google Cloud Console.
  const apiKey = process.env.GOOGLE_MAPS_KEY;
  // Los AdvancedMarker necesitan un Map ID. DEMO_MAP_ID sirve para desarrollo;
  // en producción crea uno en Google Cloud Console y ponlo en GOOGLE_MAPS_MAP_ID.
  const mapId = process.env.GOOGLE_MAPS_MAP_ID ?? "DEMO_MAP_ID";

  if (!apiKey) {
    return (
      <main className="flex flex-1 items-center justify-center p-8">
        <p role="alert" className="text-muted">
          Falta la variable <code>GOOGLE_MAPS_KEY</code> en el entorno.
        </p>
      </main>
    );
  }

  let lugares;
  try {
    lugares = await obtenerLugaresMapa();
  } catch (error) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
        <h1 className="text-lg font-semibold text-ink">No pudimos cargar el mapa</h1>
        <p role="alert" className="max-w-md text-sm text-muted">
          {error instanceof Error ? error.message : "Intenta de nuevo en un momento."}
        </p>
      </main>
    );
  }

  return (
    <main className="relative flex h-dvh flex-col">
      <PupusaMap apiKey={apiKey} mapId={mapId} lugares={lugares} />
    </main>
  );
}
