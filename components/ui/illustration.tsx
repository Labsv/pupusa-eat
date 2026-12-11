import Image from "next/image";

// Ilustraciones del set de íconos del Figma (estilo kawaii). Los archivos viven en
// public/illustrations/<nombre>.png. Son provisionales (recortes de capturas):
// cuando haya SVG exportados desde Figma, basta con reemplazar los archivos.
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
      src={`/illustrations/${name}.png`}
      alt=""
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    />
  );
}
