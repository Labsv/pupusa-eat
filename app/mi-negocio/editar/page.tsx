import type { Metadata } from "next";
import { EditarForm } from "@/components/negocio/editar-form";

export const metadata: Metadata = { title: "Modificar mi negocio" };

export default function EditarNegocioPage() {
  return (
    <main className="flex-1">
      <EditarForm />
    </main>
  );
}
