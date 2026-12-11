import Image from "next/image";

// Ilustraciones del set de íconos del Figma (estilo kawaii). Los archivos viven en
// public/illustrations/<nombre>.svg (exportados de Figma) o .png (recortes
// provisionales de capturas, mientras no haya SVG).
export type IllustrationName =
  | "camara"
  | "pet-friendly"
  | "family-friendly"
  | "vegan"
  | "sin-alcohol"
  | "parqueo"
  | "silla-ruedas"
  | "reservas"
  | "delivery"
  | "postres"
  | "maiz"
  | "arroz";

/** Las que ya tienen el SVG exportado de Figma; el resto sigue en PNG. */
const CON_SVG = new Set<IllustrationName>([
  "pet-friendly",
  "family-friendly",
  "vegan",
  "sin-alcohol",
  "parqueo",
  "delivery",
]);

export function Illustration({
  name,
  size = 48,
  className,
}: {
  name: IllustrationName;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={`/illustrations/${name}.${CON_SVG.has(name) ? "svg" : "png"}`}
      alt=""
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    />
  );
}
