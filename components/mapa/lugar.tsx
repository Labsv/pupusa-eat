import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { ImageIcon, MapPinIcon } from "@/components/ui/icons";
import { Illustration, type IllustrationName } from "@/components/ui/illustration";
import { cn } from "@/lib/cn";
import type { EstadoLugar, LugarMapa } from "@/lib/lugares";

// Piezas de "pe/Lugar item" (lista) y "pe/Lugar card" (tarjeta sobre el mapa) del Figma.

/** Degradados de pe/Foto mientras el lugar no tenga foto. */
const DEGRADADOS = [
  "from-orange-300 to-orange-800",
  "from-amber-200 to-amber-700",
  "from-red-300 to-red-900",
  "from-emerald-200 to-emerald-800",
];

export function FotoLugar({
  lugar,
  indice,
  className,
}: {
  lugar: LugarMapa;
  indice: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-linear-to-br",
        DEGRADADOS[indice % DEGRADADOS.length],
        className,
      )}
    >
      {lugar.foto_url ? (
        <Image src={lugar.foto_url} alt="" fill sizes="300px" className="object-cover" />
      ) : (
        <ImageIcon className="size-12 text-white/70" strokeWidth={1.5} />
      )}
    </div>
  );
}

export function BadgeTipo({ lugar, className }: { lugar: LugarMapa; className?: string }) {
  return lugar.tipos[0] === "comedor" ? (
    <Badge variant="neutral" className={className}>Comedor</Badge>
  ) : (
    <Badge variant="brand" className={cn("border-orange-800!", className)}>Pupusería</Badge>
  );
}

/** "Col. Escalón · 0.8 km" */
export function MetaLugar({ lugar, distanciaKm }: { lugar: LugarMapa; distanciaKm?: number }) {
  return (
    <p className="flex min-w-0 items-center gap-1 text-sm text-muted">
      <MapPinIcon className="size-3.5 shrink-0 text-slate-500" />
      <span className="truncate">
        {lugar.zona}
        {distanciaKm !== undefined && ` · ${formatoDistancia(distanciaKm)}`}
      </span>
    </p>
  );
}

const COLOR_ESTADO: Record<EstadoLugar["tipo"], { texto: string; punto: string }> = {
  abierto: { texto: "text-green-700", punto: "bg-green-600" },
  pronto: { texto: "text-amber-700", punto: "bg-amber-600" },
  cerrado: { texto: "text-red-700", punto: "bg-red-600" },
};

export function EstadoLugarTexto({ estado }: { estado: EstadoLugar }) {
  const color = COLOR_ESTADO[estado.tipo];
  return (
    <p className={cn("flex items-center gap-1.5 text-sm", color.texto)}>
      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", color.punto)} />
      {estado.texto}
    </p>
  );
}

const ATRIBUTOS: { activo: (l: LugarMapa) => boolean; ilustracion: IllustrationName; etiqueta: string }[] = [
  { activo: (l) => l.family_friendly, ilustracion: "family-friendly", etiqueta: "Family friendly" },
  { activo: (l) => l.tiene_parqueo, ilustracion: "parqueo", etiqueta: "Parqueo" },
  { activo: (l) => l.tiene_delivery, ilustracion: "delivery", etiqueta: "Entrega a domicilio" },
  { activo: (l) => l.opciones_veganas, ilustracion: "vegan", etiqueta: "Opciones vegetarianas" },
  { activo: (l) => l.pet_friendly, ilustracion: "pet-friendly", etiqueta: "Pet friendly" },
  { activo: (l) => l.acepta_reservaciones, ilustracion: "reservas", etiqueta: "Reservaciones" },
  { activo: (l) => l.accesible_silla_ruedas, ilustracion: "silla-ruedas", etiqueta: "Accesible en silla de ruedas" },
  { activo: (l) => !l.vende_alcohol, ilustracion: "sin-alcohol", etiqueta: "Sin bebidas alcohólicas" },
];

/** Hasta 3 ilustraciones de 24 px con lo más relevante del lugar. */
export function AtributosLugar({ lugar }: { lugar: LugarMapa }) {
  const activos = ATRIBUTOS.filter((a) => a.activo(lugar)).slice(0, 3);
  if (activos.length === 0) return null;
  return (
    <ul className="flex gap-1.5">
      {activos.map((a) => (
        <li key={a.ilustracion} title={a.etiqueta}>
          <Illustration name={a.ilustracion} size={24} />
          <span className="sr-only">{a.etiqueta}</span>
        </li>
      ))}
    </ul>
  );
}

/** pe/Lugar item: fila de la lista lateral. */
export function LugarItem({
  lugar,
  indice,
  distanciaKm,
  seleccionado,
  onSeleccionar,
}: {
  lugar: LugarMapa;
  indice: number;
  distanciaKm?: number;
  seleccionado: boolean;
  onSeleccionar: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSeleccionar}
      aria-pressed={seleccionado}
      className={cn(
        "flex w-full gap-3 rounded-xl border-[0.5px] border-line bg-surface p-3 text-left transition-colors",
        "hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        seleccionado && "border-brand! ring-1 ring-brand",
      )}
    >
      <FotoLugar lugar={lugar} indice={indice} className="size-22 rounded-lg" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-sm font-semibold leading-5 text-ink">{lugar.nombre}</span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
          <BadgeTipo lugar={lugar} />
          <MetaLugar lugar={lugar} distanciaKm={distanciaKm} />
        </span>
        <EstadoLugarTexto estado={lugar.estado} />
        <AtributosLugar lugar={lugar} />
      </span>
    </button>
  );
}

/** pe/Lugar card: tarjeta que aparece sobre el pin seleccionado. */
export function LugarCard({
  lugar,
  indice,
  distanciaKm,
}: {
  lugar: LugarMapa;
  indice: number;
  distanciaKm?: number;
}) {
  return (
    <article className="w-75 overflow-hidden rounded-xl border-[0.5px] border-line bg-surface text-left shadow-[0_4px_6px_rgb(0_0_0/0.09)]">
      <div className="relative">
        <FotoLugar lugar={lugar} indice={indice} className="h-42 w-full" />
        <BadgeTipo lugar={lugar} className="absolute left-3 top-3" />
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h2 className="text-lg font-semibold leading-7 text-ink">{lugar.nombre}</h2>
        <MetaLugar lugar={lugar} distanciaKm={distanciaKm} />
        <EstadoLugarTexto estado={lugar.estado} />
        <AtributosLugar lugar={lugar} />
      </div>
    </article>
  );
}

export function formatoDistancia(km: number) {
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}
