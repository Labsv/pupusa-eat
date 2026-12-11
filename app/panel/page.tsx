import type { Metadata } from "next";
import { Proximamente } from "@/components/panel/proximamente";

export const metadata: Metadata = { title: "Inicio" };

export default function PanelHome() {
  return <Proximamente title="Inicio" />;
}
