import type { Metadata } from "next";
import { PedidoNuevo } from "@/components/pedidos/pedido-nuevo";

export const metadata: Metadata = { title: "Nuevo pedido" };

export default function NuevoPedidoPage() {
  return (
    <main className="flex-1">
      <PedidoNuevo />
    </main>
  );
}
