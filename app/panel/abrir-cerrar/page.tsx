import type { Metadata } from "next";
import { AbrirCerrarForm } from "@/components/panel/abrir-cerrar-form";
import { PageHeader } from "@/components/panel/page-header";

export const metadata: Metadata = { title: "Abrir / Cerrar" };

export default function AbrirCerrarPage() {
  return (
    <>
      <PageHeader
        title="Abrir / Cerrar"
        description="Indica a tus clientes si estás atendiendo en este momento."
      />
      <AbrirCerrarForm />
    </>
  );
}
