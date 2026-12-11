"use client";

import { useState } from "react";
import { Catalogo } from "./catalogo";
import { PedidoPanel } from "./pedido-panel";
import { PRODUCTOS_EJEMPLO } from "./productos-ejemplo";
import type { LineaPedido, Producto } from "./tipos";

// El diseño arranca con una ensalada ya en el pedido.
const LINEA_INICIAL = { id: "ensalada-fresca-de-la-huerta", nota: "Aderezo: mil islas" };

export function PedidoNuevo() {
  const [lineas, setLineas] = useState<LineaPedido[]>(() => {
    const producto = PRODUCTOS_EJEMPLO.find((p) => p.id === LINEA_INICIAL.id);
    return producto ? [{ producto, cantidad: 1, nota: LINEA_INICIAL.nota }] : [];
  });

  const agregar = (producto: Producto) =>
    setLineas((actual) =>
      actual.some((l) => l.producto.id === producto.id)
        ? actual.map((l) => (l.producto.id === producto.id ? { ...l, cantidad: l.cantidad + 1 } : l))
        : [...actual, { producto, cantidad: 1 }],
    );

  const cambiarCantidad = (id: string, delta: 1 | -1) =>
    setLineas((actual) =>
      actual.flatMap((l) => {
        if (l.producto.id !== id) return [l];
        const cantidad = l.cantidad + delta;
        return cantidad > 0 ? [{ ...l, cantidad }] : [];
      }),
    );

  const quitar = (id: string) => setLineas((actual) => actual.filter((l) => l.producto.id !== id));

  const cantidades = Object.fromEntries(lineas.map((l) => [l.producto.id, l.cantidad]));

  return (
    <div className="flex flex-col gap-4 p-4 lg:grid lg:h-dvh lg:grid-cols-[minmax(0,1fr)_370px]">
      <div className="h-[75dvh] min-h-0 lg:h-full">
        <Catalogo productos={PRODUCTOS_EJEMPLO} cantidades={cantidades} onAgregar={agregar} />
      </div>
      <div className="min-h-0 lg:h-full">
        <PedidoPanel
          lineas={lineas}
          onCambiarCantidad={cambiarCantidad}
          onQuitar={quitar}
          onVaciar={() => setLineas([])}
        />
      </div>
    </div>
  );
}
