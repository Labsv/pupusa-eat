import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ImageIcon, MapPinIcon } from "@/components/ui/icons";
import { Illustration, type IllustrationName } from "@/components/ui/illustration";
import type { Caracteristicas } from "./caracteristicas-card";
import { TIPOS_LUGAR } from "./datos-card";

type Rasgo = Exclude<keyof Caracteristicas, "alcohol" | "deliveryServicios" | "postresLista">;

const RASGOS: { key: Rasgo; ilustracion: IllustrationName; etiqueta: string }[] = [
  { key: "petFriendly", ilustracion: "pet-friendly", etiqueta: "Pet friendly" },
  { key: "familyFriendly", ilustracion: "family-friendly", etiqueta: "Family friendly" },
  { key: "parqueo", ilustracion: "parqueo", etiqueta: "Parqueo" },
  { key: "vegetariano", ilustracion: "vegan", etiqueta: "Opciones vegetarianas" },
  { key: "sillaRuedas", ilustracion: "silla-ruedas", etiqueta: "Accesible en silla de ruedas" },
  { key: "reservas", ilustracion: "reservas", etiqueta: "Reservaciones" },
  { key: "delivery", ilustracion: "delivery", etiqueta: "Entrega a domicilio" },
  { key: "postres", ilustracion: "postres", etiqueta: "Postres" },
];

export function PreviewCard({
  nombre,
  tipos,
  caracteristicas,
}: {
  nombre: string;
  tipos: string[];
  caracteristicas: Caracteristicas;
}) {
  const tipo = TIPOS_LUGAR.find((t) => t.value === tipos[0])?.label;
  const rasgos = RASGOS.filter((r) => caracteristicas[r.key]).slice(0, 3);

  return (
    <Card className="p-4!">
      <h2 className="text-[15px] font-semibold text-ink">Así te ven los clientes</h2>

      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface shadow-card">
        <div className="relative flex h-42 items-center justify-center bg-linear-to-br from-emerald-200 to-emerald-800">
          {tipo && (
            <Badge variant="brand" className="absolute left-3 top-3 border-orange-800! bg-orange-50! text-orange-800!">
              {tipo}
            </Badge>
          )}
          <ImageIcon className="size-12 text-white/70" strokeWidth={1.5} />
        </div>

        <div className="p-4">
          <p className="text-[17px] font-semibold leading-7 text-ink">{nombre.trim() || "Nombre del lugar"}</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
            <MapPinIcon className="size-4 shrink-0 text-slate-500" />
            Col. Escalón · 0.8 km
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-success">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success" />
            Abierto · cierra 9:00 p. m.
          </p>
          {rasgos.length > 0 && (
            <ul className="mt-2 flex gap-1.5">
              {rasgos.map((r) => (
                <li key={r.key}>
                  <Illustration name={r.ilustracion} size={24} />
                  <span className="sr-only">{r.etiqueta}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}
