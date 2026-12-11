"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { ImageIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { Input, Textarea } from "@/components/ui/input";
import { DietaIcono } from "./dieta-icono";
import { formatoPrecio, TASA_IMPUESTO, type LineaPedido, type TipoPedido } from "./tipos";

const TIPOS: { valor: TipoPedido; etiqueta: string }[] = [
  { valor: "mesa", etiqueta: "En mesa" },
  { valor: "llevar", etiqueta: "Para llevar" },
  { valor: "domicilio", etiqueta: "A domicilio" },
];

const foco = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function PedidoPanel({
  lineas,
  onCambiarCantidad,
  onQuitar,
  onVaciar,
}: {
  lineas: LineaPedido[];
  onCambiarCantidad: (productoId: string, delta: 1 | -1) => void;
  onQuitar: (productoId: string) => void;
  onVaciar: () => void;
}) {
  const id = useId();
  const [tipo, setTipo] = useState<TipoPedido>("domicilio");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [cupon, setCupon] = useState("");

  const unidades = lineas.reduce((n, l) => n + l.cantidad, 0);
  const subtotal = lineas.reduce((s, l) => s + l.producto.precio * l.cantidad, 0);
  const impuesto = Math.round(subtotal * TASA_IMPUESTO * 100) / 100;
  const total = subtotal + impuesto;

  const domicilio = tipo === "domicilio";
  const puedeContinuar =
    lineas.length > 0 && nombre.trim() !== "" && (!domicilio || direccion.trim() !== "");
  const ayuda =
    lineas.length === 0
      ? "Agrega productos al pedido"
      : domicilio
        ? "Introduce el nombre y la dirección de entrega"
        : "Introduce el nombre del cliente";

  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className="flex h-full min-h-0 flex-col rounded-card border border-line bg-surface shadow-card"
    >
      <header className="flex h-[57px] shrink-0 items-center justify-between border-b border-line px-4">
        <div className="flex items-center gap-1">
          <h2 id={`${id}-titulo`} className="text-xs font-medium text-black">
            Nuevo pedido
          </h2>
          <span className="inline-flex h-[17px] min-w-6 items-center justify-center rounded-full bg-orange-700 px-1.5 text-xs leading-none font-medium text-white">
            {unidades}
            <span className="sr-only"> {unidades === 1 ? "unidad" : "unidades"}</span>
          </span>
        </div>
        <button
          type="button"
          aria-label="Vaciar pedido"
          onClick={onVaciar}
          className={`grid size-8 place-items-center rounded-md text-red-600 hover:bg-red-50 ${foco}`}
        >
          <TrashIcon />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-3">
        <div
          role="radiogroup"
          aria-label="Tipo de pedido"
          className="grid shrink-0 grid-cols-3 gap-1 rounded-lg bg-[#f1efe4] p-1"
        >
          {TIPOS.map(({ valor, etiqueta }) => (
            <label key={valor}>
              <input
                type="radio"
                name="tipo_pedido"
                value={valor}
                checked={tipo === valor}
                onChange={() => setTipo(valor)}
                className="peer sr-only"
              />
              <span className="flex h-8 cursor-pointer items-center justify-center rounded-md text-sm font-medium text-slate-700 transition-colors hover:text-ink peer-checked:bg-white peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                {etiqueta}
              </span>
            </label>
          ))}
        </div>

        <div className="flex shrink-0 flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Nombre del cliente" htmlFor={`${id}-nombre`}>
              <Input
                id={`${id}-nombre`}
                name="cliente_nombre"
                placeholder="Nombre"
                autoComplete="off"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </Field>
            <Field label="Teléfono" htmlFor={`${id}-telefono`}>
              <Input
                id={`${id}-telefono`}
                name="cliente_telefono"
                type="tel"
                placeholder="Número de 10 dígitos"
                autoComplete="off"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </Field>
          </div>
          {domicilio && (
            <Field label="Dirección de entrega" htmlFor={`${id}-direccion`}>
              <Textarea
                id={`${id}-direccion`}
                name="direccion_entrega"
                placeholder="Dirección completa y código postal"
                autoComplete="off"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
              />
            </Field>
          )}
        </div>

        {lineas.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">Aún no hay productos en el pedido.</p>
        ) : (
          <ul className="mt-1 flex shrink-0 flex-col gap-2">
            {lineas.map(({ producto, cantidad, nota }) => (
              <li
                key={producto.id}
                className="flex gap-3 rounded-card border border-line bg-surface p-3 shadow-sm"
              >
                <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-[#f1f3f3]">
                  {producto.imagen ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={producto.imagen}
                      alt=""
                      className="size-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <div className="grid size-full place-items-center text-muted">
                      <ImageIcon className="size-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex min-w-0 items-center gap-1 text-xs leading-[18px] font-medium text-black [&>svg]:size-3.5">
                      <DietaIcono dieta={producto.dieta} />
                      {producto.nombre}
                    </p>
                    <p className="shrink-0 text-sm leading-[18px] font-semibold text-black">
                      {formatoPrecio(producto.precio * cantidad)}
                    </p>
                  </div>
                  {nota && <p className="text-xs leading-[18px] text-muted">{nota}</p>}
                  <p className="text-xs leading-[18px] text-muted">
                    {formatoPrecio(producto.precio)} por unidad
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex h-8 items-center rounded-full border border-line px-2">
                      <button
                        type="button"
                        aria-label={`Quitar una unidad de ${producto.nombre}`}
                        onClick={() => onCambiarCantidad(producto.id, -1)}
                        className={`grid size-5 place-items-center rounded-full border border-line text-muted hover:bg-background ${foco}`}
                      >
                        <MinusIcon className="size-3.5" />
                      </button>
                      <span className="w-[54px] text-center text-sm font-medium text-black">{cantidad}</span>
                      <button
                        type="button"
                        aria-label={`Agregar una unidad de ${producto.nombre}`}
                        onClick={() => onCambiarCantidad(producto.id, 1)}
                        className={`grid size-5 place-items-center rounded-full border border-line text-muted hover:bg-background ${foco}`}
                      >
                        <PlusIcon className="size-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Quitar ${producto.nombre} del pedido`}
                      onClick={() => onQuitar(producto.id)}
                      className={`grid size-8 place-items-center rounded-md text-red-600 hover:bg-red-50 ${foco}`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="shrink-0 border-t border-line p-3">
        <div className="flex gap-2 border-b border-line pb-2">
          <label htmlFor={`${id}-cupon`} className="sr-only">
            Código de cupón
          </label>
          <Input
            id={`${id}-cupon`}
            name="cupon"
            placeholder="Código de cupón"
            autoComplete="off"
            value={cupon}
            onChange={(e) => setCupon(e.target.value)}
            className="min-w-0 flex-1"
          />
          {/* TODO: validar cupón */}
          <Button variant="outline" disabled={cupon.trim() === ""}>
            Aplicar
          </Button>
        </div>

        <dl aria-live="polite" className="mt-2 flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="text-black">{formatoPrecio(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Impuesto ({Math.round(TASA_IMPUESTO * 100)}%)</dt>
            <dd className="text-black">{formatoPrecio(impuesto)}</dd>
          </div>
          <div className="flex items-baseline justify-between">
            <dt className="font-semibold text-black">Total</dt>
            <dd className="text-lg font-bold text-black">{formatoPrecio(total)}</dd>
          </div>
        </dl>

        {/* TODO: ir a pago */}
        <Button
          className="mt-2 w-full"
          disabled={!puedeContinuar}
          aria-describedby={puedeContinuar ? undefined : `${id}-ayuda`}
        >
          Continuar al pago
        </Button>
        {!puedeContinuar && (
          <p id={`${id}-ayuda`} className="mt-2 text-center text-xs leading-4 text-muted">
            {ayuda}
          </p>
        )}
      </div>
    </section>
  );
}
