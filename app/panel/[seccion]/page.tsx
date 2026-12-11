import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Proximamente } from "@/components/panel/proximamente";
import { PANEL_SECTIONS } from "@/components/panel/sections";

// Secciones sin pantalla propia todavía. Las que tengan carpeta (p. ej. abrir-cerrar)
// ganan a esta ruta dinámica, y cualquier otro slug devuelve 404.
function buscar(slug: string) {
  return PANEL_SECTIONS.find((s) => s.slug !== "" && s.slug === slug);
}

export async function generateMetadata({
  params,
}: Readonly<{ params: Promise<{ seccion: string }> }>): Promise<Metadata> {
  const seccion = buscar((await params).seccion);
  return { title: seccion?.label };
}

export default async function SeccionPendiente({
  params,
}: Readonly<{ params: Promise<{ seccion: string }> }>) {
  const seccion = buscar((await params).seccion);
  if (!seccion) notFound();

  return <Proximamente title={seccion.label} />;
}
