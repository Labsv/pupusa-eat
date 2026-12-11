"use client";

import Image from "next/image";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ImageIcon, SearchIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { DietaIcono } from "./dieta-icono";
import {
  CATEGORIA_LABEL,
  DIETA_LABEL,
  PROTEINA_LABEL,
  formatoPrecio,
  type Categoria,
  type Dieta,
  type Producto,
  type Proteina,
} from "./tipos";

type Filtro = Categoria | "todo";

const DIETAS = Object.keys(DIETA_LABEL) as Dieta[];
const PROTEINAS = Object.keys(PROTEINA_LABEL) as Proteina[];
const PESTANAS: Array<{ id: Filtro; label: string }> = [
  { id: "todo", label: "Todo" },
  ...(Object.keys(CATEGORIA_LABEL) as Categoria[]).map((id) => ({ id, label: CATEGORIA_LABEL[id] })),
];

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const alternar = <T,>(lista: T[], valor: T) =>
  lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];

export function Catalogo({
  productos,
  cantidades,
  onAgregar,
}: {
  productos: Producto[];
  cantidades: Record<string, number>;
  onAgregar: (producto: Producto) => void;
}) {
  const idPanel = useId();
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<Filtro>("todo");
  const [dietas, setDietas] = useState<Dieta[]>([]);
  const [proteinas, setProteinas] = useState<Proteina[]>([]);

  const consulta = normalizar(busqueda.trim());
  const visibles = productos.filter(
    (p) =>
      (categoria === "todo" || p.categoria === categoria) &&
      (dietas.length === 0 || dietas.includes(p.dieta)) &&
      (proteinas.length === 0 || (p.proteina !== undefined && proteinas.includes(p.proteina))) &&
      normalizar(p.nombre).includes(consulta),
  );

  return (
    <section
      aria-label="Catálogo de productos"
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
        <div className="relative w-full sm:w-60">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-slate-500" />
          <Input
            type="search"
            aria-label="Buscar productos"
            placeholder="Buscar productos…"
            autoComplete="off"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-[34px]"
          />
        </div>

        <div role="group" aria-label="Filtrar por dieta" className="flex flex-wrap items-center gap-2">
          {DIETAS.map((dieta) => (
            <FiltroChip
              key={dieta}
              activo={dietas.includes(dieta)}
              onClick={() => setDietas(alternar(dietas, dieta))}
            >
              <DietaIcono dieta={dieta} className="size-3.5!" />
              {DIETA_LABEL[dieta]}
            </FiltroChip>
          ))}
        </div>

        <div aria-hidden="true" className="hidden h-5 w-px bg-line lg:block" />

        <div role="group" aria-label="Filtrar por proteína" className="flex flex-wrap items-center gap-2">
          {PROTEINAS.map((proteina) => (
            <FiltroChip
              key={proteina}
              activo={proteinas.includes(proteina)}
              onClick={() => setProteinas(alternar(proteinas, proteina))}
            >
              {PROTEINA_LABEL[proteina]}
            </FiltroChip>
          ))}
        </div>
      </div>

      <div className="border-b border-line px-3 py-[9px]">
        <div role="tablist" aria-label="Categorías" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-lg bg-[#f1efe4] p-1">
          {PESTANAS.map(({ id, label }) => {
            const activa = categoria === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`${idPanel}-${id}`}
                aria-selected={activa}
                aria-controls={idPanel}
                onClick={() => setCategoria(id)}
                className={cn(
                  "h-8 shrink-0 rounded-md px-3 text-[15px] font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand",
                  activa ? "bg-white text-ink shadow-sm" : "text-slate-700 hover:text-ink",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={idPanel}
        aria-labelledby={`${idPanel}-${categoria}`}
        className="min-h-0 flex-1 overflow-y-auto p-3"
      >
        {visibles.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
            {visibles.map((producto) => (
              <li key={producto.id} className="flex">
                <TarjetaProducto
                  producto={producto}
                  cantidad={cantidades[producto.id] ?? 0}
                  onAgregar={onAgregar}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="py-16 text-center text-muted">
            No hay productos que coincidan con tu búsqueda.
          </p>
        )}
      </div>

      <p className="border-t border-line px-4 py-1.5 text-sm text-[#67787c]">
        {visibles.length === 1 ? "1 producto" : `${visibles.length} productos`}
      </p>
    </section>
  );
}

function FiltroChip({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={cn(
        "inline-flex h-[38px] items-center gap-1 rounded-full border border-brand-hover px-3 text-[15px] font-medium text-brand-hover transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        activo ? "bg-brand-soft ring-1 ring-brand-hover" : "bg-white hover:bg-brand-soft",
      )}
    >
      {children}
    </button>
  );
}

function TarjetaProducto({
  producto,
  cantidad,
  onAgregar,
}: {
  producto: Producto;
  cantidad: number;
  onAgregar: (producto: Producto) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onAgregar(producto)}
      className={cn(
        "relative flex w-full flex-col items-start rounded-lg bg-white p-2 text-left",
        "shadow-[0_1px_3px_rgb(0_0_0/0.16),0_0_1px_rgb(0_0_0/0.08)] transition-shadow hover:shadow-[0_2px_8px_rgb(0_0_0/0.18),0_0_1px_rgb(0_0_0/0.08)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
      )}
    >
      {cantidad > 0 && (
        <span className="absolute left-2 top-2 z-10 flex h-6 min-w-5 items-center justify-center rounded-full bg-orange-700 px-1.5 text-sm font-medium text-white">
          <span className="sr-only">En el pedido: </span>
          {cantidad}
        </span>
      )}

      <span className="relative mb-3 block h-28 w-full shrink-0">
        {producto.imagen ? (
          <Image src={producto.imagen} alt="" fill sizes="200px" className="object-contain" />
        ) : (
          <span className="flex size-full items-center justify-center rounded-md bg-background text-disabled">
            <ImageIcon className="size-8" strokeWidth={1.5} />
          </span>
        )}
      </span>

      <span className="inline-flex h-[26px] items-center gap-1 rounded-full border border-line px-2 text-[13px] text-ink">
        <DietaIcono dieta={producto.dieta} className="size-3!" />
        {DIETA_LABEL[producto.dieta]}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[15px] font-medium leading-6 text-ink">{producto.nombre}</span>
      <span className="mt-1.5 text-sm font-semibold text-orange-700">{formatoPrecio(producto.precio)}</span>
    </button>
  );
}
