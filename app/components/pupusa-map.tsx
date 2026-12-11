"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  APIProvider,
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  Map,
  useMap,
} from "@vis.gl/react-google-maps";
import type { LugarMapa, TipoLugar } from "../lib/lugares";

// San Salvador, El Salvador
const DEFAULT_CENTER = { lat: 13.6929, lng: -89.2182 };

type FiltroTipo = "todos" | TipoLugar;

const ETIQUETA_TIPO: Record<TipoLugar, string> = {
  pupuseria: "Pupusería",
  comedor: "Comedor",
};

export function PupusaMap({
  apiKey,
  mapId,
  lugares,
}: Readonly<{ apiKey: string; mapId: string; lugares: LugarMapa[] }>) {
  const [tipo, setTipo] = useState<FiltroTipo>("todos");
  const [soloAbiertos, setSoloAbiertos] = useState(false);
  const [conParqueo, setConParqueo] = useState(false);
  const [conReservas, setConReservas] = useState(false);
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [listaAbierta, setListaAbierta] = useState(false);

  const visibles = useMemo(
    () =>
      lugares.filter(
        (l) =>
          (tipo === "todos" || l.tipos.includes(tipo)) &&
          (!soloAbiertos || l.abierto_ahora) &&
          (!conParqueo || l.tiene_parqueo) &&
          (!conReservas || l.acepta_reservaciones),
      ),
    [lugares, tipo, soloAbiertos, conParqueo, conReservas],
  );

  const seleccionado = visibles.find((l) => l.id === seleccionadoId) ?? null;

  return (
    <APIProvider apiKey={apiKey} language="es" region="SV">
      <Map
        className="h-full w-full"
        mapId={mapId}
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12}
        gestureHandling="greedy"
        clickableIcons={false}
        disableDefaultUI
        zoomControl
        onClick={() => setSeleccionadoId(null)}
      >
        <AjustarVista lugares={lugares} />
        <CentrarEn lugar={seleccionado} />
        {visibles.map((lugar) => (
          <AdvancedMarker
            key={lugar.id}
            position={{ lat: lugar.latitud, lng: lugar.longitud }}
            anchorPoint={AdvancedMarkerAnchorPoint.BOTTOM_CENTER}
            zIndex={lugar.id === seleccionadoId ? 1000 : undefined}
            title={lugar.nombre}
            onClick={() => setSeleccionadoId(lugar.id)}
          >
            <PinLugar lugar={lugar} activo={lugar.id === seleccionadoId} />
          </AdvancedMarker>
        ))}
      </Map>

      {/* Panel: filtros + lista */}
      <section
        aria-label="Lugares"
        className="pointer-events-none absolute inset-x-3 top-3 flex max-h-[calc(100dvh-1.5rem)] flex-col md:inset-x-auto md:left-4 md:top-4 md:w-[380px]"
      >
        <div className="pointer-events-auto flex min-h-0 flex-col rounded-2xl border border-stone-200 bg-white/95 shadow-lg backdrop-blur">
          <header className="flex items-center gap-2 px-4 pt-4">
            <span className="text-lg font-bold tracking-tight text-stone-900">
              pupusa<span className="text-orange-700">.eat</span>
            </span>
            <span className="ml-auto text-sm text-stone-500">
              {visibles.length} {visibles.length === 1 ? "lugar" : "lugares"}
            </span>
          </header>

          <div className="flex flex-wrap gap-2 px-4 py-3">
            {(["todos", "pupuseria", "comedor"] as const).map((t) => (
              <Chip key={t} activo={tipo === t} onClick={() => setTipo(t)}>
                {t === "todos" ? "Todos" : ETIQUETA_TIPO[t] + "s"}
              </Chip>
            ))}
            <span className="w-px self-stretch bg-stone-200" aria-hidden />
            <Chip activo={soloAbiertos} onClick={() => setSoloAbiertos((v) => !v)}>
              Abierto ahora
            </Chip>
            <Chip activo={conParqueo} onClick={() => setConParqueo((v) => !v)}>
              Parqueo
            </Chip>
            <Chip activo={conReservas} onClick={() => setConReservas((v) => !v)}>
              Reservaciones
            </Chip>
          </div>

          <button
            type="button"
            onClick={() => setListaAbierta((v) => !v)}
            className="mx-4 mb-3 h-9 rounded-md border border-stone-200 text-sm font-medium text-stone-700 md:hidden"
            aria-expanded={listaAbierta}
          >
            {listaAbierta ? "Ocultar lista" : "Ver lista"}
          </button>

          <ul
            className={`${listaAbierta ? "flex" : "hidden"} min-h-0 flex-col gap-1 overflow-y-auto border-t border-stone-100 p-2 md:flex`}
          >
            {visibles.length === 0 && (
              <li className="px-3 py-6 text-center text-sm text-stone-500">
                Ningún lugar coincide con los filtros.
              </li>
            )}
            {visibles.map((lugar) => (
              <li key={lugar.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSeleccionadoId(lugar.id);
                    setListaAbierta(false);
                  }}
                  className={`flex w-full flex-col gap-1 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-stone-50 ${
                    lugar.id === seleccionadoId ? "bg-orange-50 hover:bg-orange-50" : ""
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-medium text-stone-900">{lugar.nombre}</span>
                    <Calificacion lugar={lugar} />
                  </span>
                  <span className="flex items-center gap-2 text-sm text-stone-500">
                    <EstadoApertura abierto={lugar.abierto_ahora} />
                    <span aria-hidden>·</span>
                    <span>{[lugar.distrito, lugar.departamento].filter(Boolean).join(", ")}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {seleccionado && (
        <TarjetaLugar lugar={seleccionado} onCerrar={() => setSeleccionadoId(null)} />
      )}
    </APIProvider>
  );
}

/** Encuadra todos los lugares la primera vez que carga el mapa. */
function AjustarVista({ lugares }: Readonly<{ lugares: LugarMapa[] }>) {
  const map = useMap();
  const listo = useRef(false);

  useEffect(() => {
    if (!map || listo.current || lugares.length === 0) return;
    listo.current = true;
    if (lugares.length === 1) {
      map.setCenter({ lat: lugares[0].latitud, lng: lugares[0].longitud });
      map.setZoom(15);
      return;
    }
    const lats = lugares.map((l) => l.latitud);
    const lngs = lugares.map((l) => l.longitud);
    const bounds = {
      north: Math.max(...lats),
      south: Math.min(...lats),
      east: Math.max(...lngs),
      west: Math.min(...lngs),
    };
    // Deja espacio para el panel de la izquierda en escritorio.
    const escritorio = window.matchMedia("(min-width: 768px)").matches;
    map.fitBounds(bounds, escritorio ? { top: 60, bottom: 60, left: 420, right: 60 } : 60);
  }, [map, lugares]);

  return null;
}

/** Mueve el mapa al lugar seleccionado. */
function CentrarEn({ lugar }: Readonly<{ lugar: LugarMapa | null }>) {
  const map = useMap();
  useEffect(() => {
    if (!map || !lugar) return;
    map.panTo({ lat: lugar.latitud, lng: lugar.longitud });
    if ((map.getZoom() ?? 0) < 14) map.setZoom(14);
  }, [map, lugar]);
  return null;
}

function PinLugar({ lugar, activo }: Readonly<{ lugar: LugarMapa; activo: boolean }>) {
  const esPupuseria = lugar.tipos.includes("pupuseria");
  const color = !lugar.abierto_ahora
    ? "bg-stone-500"
    : esPupuseria
      ? "bg-orange-700"
      : "bg-emerald-700";

  return (
    <div className="flex flex-col items-center">
      {activo && (
        <span className="mb-1 whitespace-nowrap rounded-full bg-stone-900 px-2.5 py-1 text-xs font-medium text-white shadow">
          {lugar.nombre}
        </span>
      )}
      <span
        className={`flex items-center justify-center rounded-full border-2 border-white text-white shadow-md transition-transform ${color} ${
          activo ? "size-11 scale-110 ring-4 ring-orange-700/25" : "size-9"
        }`}
      >
        {esPupuseria ? <IconoPupusa /> : <IconoCubiertos />}
      </span>
      <span className={`-mt-1 size-2 rotate-45 ${color}`} aria-hidden />
    </div>
  );
}

function TarjetaLugar({
  lugar,
  onCerrar,
}: Readonly<{ lugar: LugarMapa; onCerrar: () => void }>) {
  const caracteristicas = [
    lugar.tiene_parqueo && "Parqueo",
    lugar.acepta_reservaciones && "Reservaciones",
    lugar.tiene_delivery && "Delivery",
    lugar.pet_friendly && "Pet friendly",
    lugar.family_friendly && "Familiar",
    lugar.accesible_silla_ruedas && "Accesible",
  ].filter(Boolean) as string[];

  const comoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${lugar.latitud},${lugar.longitud}`;

  return (
    <article
      aria-label={lugar.nombre}
      className="absolute inset-x-3 bottom-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl md:inset-x-auto md:bottom-6 md:left-[412px] md:w-[360px]"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            {lugar.tipos.map((t) => (
              <span
                key={t}
                className="rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-800"
              >
                {ETIQUETA_TIPO[t]}
              </span>
            ))}
            <EstadoApertura abierto={lugar.abierto_ahora} />
          </div>
          <h2 className="text-lg font-semibold leading-tight text-stone-900">{lugar.nombre}</h2>
          <p className="mt-0.5 text-sm text-stone-500">
            {[lugar.direccion, lugar.distrito, lugar.departamento].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="mt-2">
        <Calificacion lugar={lugar} conTexto />
      </div>

      {lugar.descripcion && (
        <p className="mt-2 line-clamp-2 text-sm text-stone-700">{lugar.descripcion}</p>
      )}

      {caracteristicas.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {caracteristicas.map((c) => (
            <li key={c} className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-700">
              {c}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex gap-2">
        <a
          href={comoLlegar}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 flex-1 items-center justify-center rounded-md bg-stone-100 text-sm font-medium text-stone-900 hover:bg-stone-200"
        >
          Cómo llegar
        </a>
        <span
          className="flex h-10 flex-1 cursor-not-allowed items-center justify-center rounded-md bg-stone-900 text-sm font-medium text-white opacity-60"
          title="Próximamente"
        >
          Ver detalles
        </span>
      </div>
    </article>
  );
}

function Chip({
  activo,
  onClick,
  children,
}: Readonly<{ activo: boolean; onClick: () => void; children: React.ReactNode }>) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`h-8 rounded-full border px-3 text-sm transition-colors ${
        activo
          ? "border-orange-700 bg-orange-700 text-white"
          : "border-orange-200 bg-white text-orange-800 hover:bg-orange-50"
      }`}
    >
      {children}
    </button>
  );
}

function EstadoApertura({ abierto }: Readonly<{ abierto: boolean }>) {
  return (
    <span className={`text-xs font-medium ${abierto ? "text-green-700" : "text-stone-500"}`}>
      {abierto ? "Abierto" : "Cerrado"}
    </span>
  );
}

function Calificacion({ lugar, conTexto = false }: Readonly<{ lugar: LugarMapa; conTexto?: boolean }>) {
  if (lugar.calificacion_promedio === null) {
    return conTexto ? <span className="text-sm text-stone-500">Sin reseñas todavía</span> : null;
  }
  return (
    <span className="flex items-center gap-1 text-sm text-stone-700">
      <span className="text-amber-500" aria-hidden>★</span>
      <span className="font-medium">{lugar.calificacion_promedio.toFixed(1)}</span>
      <span className="text-stone-500">
        ({lugar.total_resenas}
        {conTexto ? (lugar.total_resenas === 1 ? " reseña" : " reseñas") : ""})
      </span>
    </span>
  );
}

function IconoPupusa() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <ellipse cx="12" cy="13" rx="9" ry="6" />
      <path d="M7 12.5c1.5-1 3-1 4.5 0s3 1 5.5-.5" strokeLinecap="round" />
    </svg>
  );
}

function IconoCubiertos() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}
