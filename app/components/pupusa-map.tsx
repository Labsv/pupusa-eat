"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  APIProvider,
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  Map,
  useMap,
  type MapCameraChangedEvent,
} from "@vis.gl/react-google-maps";
import { TogglePill } from "@/components/ui/chip";
import { ChevronDownIcon, SearchIcon } from "@/components/ui/icons";
import { MapaHeader } from "@/components/mapa/mapa-header";
import { LugarCard, LugarItem } from "@/components/mapa/lugar";
import { cn } from "@/lib/cn";
import type { LugarMapa, TipoLugar } from "@/lib/lugares";

// Vista "Público · Mapa" del Figma: lista con filtros a la izquierda y mapa a la derecha.

const SAN_SALVADOR = { lat: 13.6929, lng: -89.2182 };

/** Límites visibles del mapa (north/south/east/west). */
type Zona = MapCameraChangedEvent["detail"]["bounds"];
type Orden = "cercanos" | "calificacion" | "nombre";
type Coordenadas = { lat: number; lng: number };

export function PupusaMap({
  apiKey,
  mapId,
  lugares,
}: Readonly<{ apiKey: string; mapId: string; lugares: LugarMapa[] }>) {
  const [busqueda, setBusqueda] = useState("");
  const [tipo, setTipo] = useState<"todos" | TipoLugar>("todos");
  const [soloAbiertos, setSoloAbiertos] = useState(false);
  const [petFriendly, setPetFriendly] = useState(false);
  const [conDelivery, setConDelivery] = useState(false);
  const [zona, setZona] = useState<Zona | null>(null);
  const [orden, setOrden] = useState<Orden | null>(null);
  const [ubicacion, setUbicacion] = useState<Coordenadas | null>(null);
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [vistaMovil, setVistaMovil] = useState<"mapa" | "lista">("mapa");

  // Distancias "· 0.8 km" si la persona comparte su ubicación.
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) => setUbicacion({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {},
      { maximumAge: 5 * 60 * 1000, timeout: 10_000 },
    );
  }, []);

  // El color del degradado de cada lugar no cambia al filtrar.
  const indices = useMemo(() => new globalThis.Map(lugares.map((l, i) => [l.id, i])), [lugares]);

  const distancias = useMemo(() => {
    const d = new globalThis.Map<string, number>();
    if (ubicacion) for (const l of lugares) d.set(l.id, distanciaKm(ubicacion, l));
    return d;
  }, [lugares, ubicacion]);

  const ordenEfectivo: Orden = orden ?? (ubicacion ? "cercanos" : "calificacion");

  const visibles = useMemo(() => {
    const texto = normalizar(busqueda.trim());
    const filtrados = lugares.filter(
      (l) =>
        (tipo === "todos" || l.tipos.includes(tipo)) &&
        (!soloAbiertos || l.estado.tipo !== "cerrado") &&
        (!petFriendly || l.pet_friendly) &&
        (!conDelivery || l.tiene_delivery) &&
        (!zona || dentroDe(zona, l)) &&
        (!texto ||
          normalizar([l.nombre, l.zona, l.direccion, l.distrito, l.departamento].join(" ")).includes(texto)),
    );
    return filtrados.sort((a, b) => {
      if (ordenEfectivo === "cercanos" && ubicacion)
        return (distancias.get(a.id) ?? 0) - (distancias.get(b.id) ?? 0);
      if (ordenEfectivo === "calificacion")
        return (b.calificacion_promedio ?? 0) - (a.calificacion_promedio ?? 0);
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [lugares, busqueda, tipo, soloAbiertos, petFriendly, conDelivery, zona, ordenEfectivo, ubicacion, distancias]);

  const seleccionado = visibles.find((l) => l.id === seleccionadoId) ?? null;

  const seleccionar = useCallback((id: string) => {
    setSeleccionadoId(id);
    setVistaMovil("mapa");
  }, []);

  const conteo =
    `${visibles.length} ${visibles.length === 1 ? "lugar" : "lugares"}` +
    (zona ? " en esta zona" : ubicacion ? " cerca de ti" : "");

  return (
    <APIProvider apiKey={apiKey} language="es" region="SV">
      <div className="flex h-dvh flex-col">
        <MapaHeader busqueda={busqueda} onBusqueda={setBusqueda} />

        <div className="relative flex min-h-0 flex-1">
          {/* Panel lista */}
          <aside
            aria-label="Lugares"
            className={cn(
              "absolute inset-0 z-10 flex-col gap-4 overflow-y-auto border-ink/75 bg-background px-4 py-5",
              "md:static md:flex md:w-100 md:shrink-0 md:border-r",
              vistaMovil === "lista" ? "flex" : "hidden",
            )}
          >
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["todos", "Todos"],
                  ["pupuseria", "Pupusería"],
                  ["comedor", "Comedor"],
                ] as const
              ).map(([valor, etiqueta]) => (
                <Filtro key={valor} activo={tipo === valor} onClick={() => setTipo(valor)}>
                  {etiqueta}
                </Filtro>
              ))}
              <Filtro activo={soloAbiertos} onClick={() => setSoloAbiertos((v) => !v)}>
                Abierto ahora
              </Filtro>
              <Filtro activo={petFriendly} onClick={() => setPetFriendly((v) => !v)}>
                Pet friendly
              </Filtro>
              <Filtro activo={conDelivery} onClick={() => setConDelivery((v) => !v)}>
                Delivery
              </Filtro>
            </div>

            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm font-semibold leading-5 text-ink">{conteo}</p>
              {zona && (
                <button
                  type="button"
                  onClick={() => setZona(null)}
                  className="text-sm text-navy underline-offset-2 hover:underline"
                >
                  Ver todos
                </button>
              )}
              <label className="relative flex items-center">
                <span className="sr-only">Ordenar por</span>
                <select
                  value={ordenEfectivo}
                  onChange={(e) => setOrden(e.target.value as Orden)}
                  className="appearance-none bg-transparent pr-5 text-sm leading-5 text-ink/70 outline-none focus-visible:ring-2 focus-visible:ring-ink/15"
                >
                  <option value="cercanos" disabled={!ubicacion}>
                    Más cercanos
                  </option>
                  <option value="calificacion">Mejor calificados</option>
                  <option value="nombre">Nombre (A–Z)</option>
                </select>
                <ChevronDownIcon className="pointer-events-none absolute right-0 size-4 text-slate-500" />
              </label>
            </div>

            {visibles.length === 0 ? (
              <p className="rounded-xl border-[0.5px] border-line bg-surface p-6 text-center text-sm text-muted">
                Ningún lugar coincide con tu búsqueda.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {visibles.map((lugar) => (
                  <li key={lugar.id}>
                    <LugarItem
                      lugar={lugar}
                      indice={indices.get(lugar.id) ?? 0}
                      distanciaKm={distancias.get(lugar.id)}
                      seleccionado={lugar.id === seleccionadoId}
                      onSeleccionar={() => seleccionar(lugar.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {/* Mapa */}
          <MapaLugares
            mapId={mapId}
            lugares={lugares}
            visibles={visibles}
            seleccionado={seleccionado}
            indices={indices}
            distancias={distancias}
            onSeleccionar={seleccionar}
            onDeseleccionar={() => setSeleccionadoId(null)}
            onBuscarEnZona={setZona}
          />

          {/* Cambiar entre lista y mapa en móvil */}
          <button
            type="button"
            onClick={() => setVistaMovil((v) => (v === "mapa" ? "lista" : "mapa"))}
            className="absolute bottom-20 left-1/2 z-20 h-10 -translate-x-1/2 rounded-full bg-ink px-5 text-sm font-medium text-white shadow-[0_4px_12px_rgb(0_0_0/0.2)] md:hidden"
          >
            {vistaMovil === "mapa" ? `Ver lista (${visibles.length})` : "Ver mapa"}
          </button>
        </div>
      </div>
    </APIProvider>
  );
}

function MapaLugares({
  mapId,
  lugares,
  visibles,
  seleccionado,
  indices,
  distancias,
  onSeleccionar,
  onDeseleccionar,
  onBuscarEnZona,
}: {
  mapId: string;
  lugares: LugarMapa[];
  visibles: LugarMapa[];
  seleccionado: LugarMapa | null;
  indices: globalThis.Map<string, number>;
  distancias: globalThis.Map<string, number>;
  onSeleccionar: (id: string) => void;
  onDeseleccionar: () => void;
  onBuscarEnZona: (zona: Zona) => void;
}) {
  const map = useMap();
  const limites = useRef<Zona | null>(null);
  // Los movimientos que hace el código (encuadre, centrar) no cuentan como "mover el mapa".
  const movimientoPropio = useRef(true);
  const [movido, setMovido] = useState(false);

  const moverMapa = useCallback((accion: (m: NonNullable<typeof map>) => void) => {
    if (!map) return;
    movimientoPropio.current = true;
    accion(map);
  }, [map]);

  // Encuadrar todos los lugares al cargar.
  const encuadrado = useRef(false);
  useEffect(() => {
    if (!map || encuadrado.current || lugares.length === 0) return;
    encuadrado.current = true;
    moverMapa((m) => {
      if (lugares.length === 1) {
        m.setCenter({ lat: lugares[0].latitud, lng: lugares[0].longitud });
        m.setZoom(15);
      } else {
        m.fitBounds(
          {
            north: Math.max(...lugares.map((l) => l.latitud)),
            south: Math.min(...lugares.map((l) => l.latitud)),
            east: Math.max(...lugares.map((l) => l.longitud)),
            west: Math.min(...lugares.map((l) => l.longitud)),
          },
          64,
        );
      }
    });
  }, [map, lugares, moverMapa]);

  // Centrar el lugar seleccionado dejando espacio para su tarjeta encima del pin.
  useEffect(() => {
    if (!seleccionado) return;
    moverMapa((m) => {
      m.panTo({ lat: seleccionado.latitud, lng: seleccionado.longitud });
      m.panBy(0, -170);
    });
  }, [seleccionado, moverMapa]);

  const alCambiarCamara = (e: MapCameraChangedEvent) => {
    limites.current = e.detail.bounds;
    if (!movimientoPropio.current) setMovido(true);
  };

  return (
    <div className="relative min-w-0 flex-1">
      <Map
        className="h-full w-full"
        mapId={mapId}
        defaultCenter={SAN_SALVADOR}
        defaultZoom={12}
        gestureHandling="greedy"
        clickableIcons={false}
        disableDefaultUI
        onCameraChanged={alCambiarCamara}
        onIdle={() => (movimientoPropio.current = false)}
        onClick={onDeseleccionar}
      >
        {visibles.map((lugar) => {
          const activo = lugar.id === seleccionado?.id;
          return (
            <AdvancedMarker
              key={lugar.id}
              position={{ lat: lugar.latitud, lng: lugar.longitud }}
              anchorPoint={AdvancedMarkerAnchorPoint.BOTTOM_CENTER}
              zIndex={activo ? 1000 : undefined}
              title={lugar.nombre}
              onClick={() => onSeleccionar(lugar.id)}
            >
              <div className="flex flex-col items-center gap-2">
                {activo && (
                  <LugarCard
                    lugar={lugar}
                    indice={indices.get(lugar.id) ?? 0}
                    distanciaKm={distancias.get(lugar.id)}
                  />
                )}
                <Image
                  src={
                    activo
                      ? "/mapa/pin-seleccionado.svg"
                      : lugar.tipos[0] === "comedor"
                        ? "/mapa/pin-comedor.svg"
                        : "/mapa/pin-pupuseria.svg"
                  }
                  alt=""
                  width={activo ? 45 : 36}
                  height={activo ? 55 : 44}
                  draggable={false}
                />
              </div>
            </AdvancedMarker>
          );
        })}
      </Map>

      {movido && (
        <button
          type="button"
          onClick={() => {
            if (limites.current) onBuscarEnZona(limites.current);
            setMovido(false);
          }}
          className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 rounded-full border border-ink/75 bg-white px-3.5 py-2 text-sm font-medium leading-6 text-ink shadow-[0_4px_12px_rgb(0_0_0/0.1)] hover:bg-background"
        >
          <SearchIcon className="size-4 text-slate-900" />
          Buscar en esta zona
        </button>
      )}

      <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-lg border border-ink/75 bg-white px-3 py-2 text-sm leading-5 text-slate-700">
        <Image src="/mapa/leyenda-pupuseria.svg" alt="" width={17} height={20} />
        Pupusería
        <Image src="/mapa/leyenda-comedor.svg" alt="" width={17} height={20} />
        Comedor
      </div>

      <div className="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-lg border border-ink/75 bg-white text-lg font-semibold leading-7 text-slate-700">
        <button
          type="button"
          aria-label="Acercar"
          onClick={() => map?.setZoom((map.getZoom() ?? 12) + 1)}
          className="px-3 py-1.5 hover:bg-background"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Alejar"
          onClick={() => map?.setZoom((map.getZoom() ?? 12) - 1)}
          className="px-3 py-1.5 hover:bg-background"
        >
          −
        </button>
      </div>
    </div>
  );
}

/** pe/Chip de los filtros: TogglePill del sistema de diseño al tamaño del Figma. */
function Filtro(props: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <TogglePill selected={props.activo} onClick={props.onClick} className="h-9 px-3">
      {props.children}
    </TogglePill>
  );
}

function distanciaKm(a: Coordenadas, l: LugarMapa) {
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(l.latitud - a.lat);
  const dLng = rad(l.longitud - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(l.latitud)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

function dentroDe(z: Zona, l: LugarMapa) {
  return l.latitud <= z.north && l.latitud >= z.south && l.longitud <= z.east && l.longitud >= z.west;
}

/** Sin tildes ni mayúsculas, para buscar "pupuseria" y encontrar "Pupusería". */
function normalizar(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
