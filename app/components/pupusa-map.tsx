"use client";

import { APIProvider, Map } from "@vis.gl/react-google-maps";

// San Salvador, El Salvador
const DEFAULT_CENTER = { lat: 13.6929, lng: -89.2182 };

export function PupusaMap({ apiKey }: Readonly<{ apiKey: string }>) {
  return (
    <APIProvider apiKey={apiKey} language="es" region="SV">
      <Map
        className="h-full w-full"
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={13}
        gestureHandling="greedy"
        clickableIcons={false}
      />
    </APIProvider>
  );
}
