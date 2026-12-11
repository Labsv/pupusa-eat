import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { CheckIcon } from "@/components/ui/icons";
import { Illustration } from "@/components/ui/illustration";
import { cn } from "@/lib/cn";

export type Masa = "maiz" | "arroz";

export const MASA_INICIAL: Masa[] = ["maiz", "arroz"];

const OPCIONES: { masa: Masa; titulo: string; descripcion: string }[] = [
  { masa: "maiz", titulo: "Maíz", descripcion: "Masa tradicional" },
  { masa: "arroz", titulo: "Arroz", descripcion: "Masa de arroz" },
];

export function TipoMasaCard({ value, onChange }: { value: Masa[]; onChange: (v: Masa[]) => void }) {
  const toggle = (masa: Masa) =>
    onChange(value.includes(masa) ? value.filter((m) => m !== masa) : [...value, masa]);

  return (
    <Card>
      <CardHeader
        title="Tipo de masa"
        description="¿Qué masa usas para tus pupusas? Puedes elegir una o ambas."
        aside={<Badge variant="brand">Solo pupuserías</Badge>}
      />
      <div role="group" aria-label="Tipo de masa" className="grid gap-4 sm:grid-cols-2">
        {OPCIONES.map(({ masa, titulo, descripcion }) => {
          const selected = value.includes(masa);
          return (
            <button
              key={masa}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(masa)}
              className={cn(
                "relative flex flex-col items-center rounded-lg border-2 bg-background p-6 pb-5 text-center",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                selected ? "border-muted" : "border-input",
              )}
            >
              {selected && (
                <span className="absolute right-2.5 top-2.5 flex size-5 items-center justify-center rounded-full bg-ink text-white">
                  <CheckIcon className="size-3.5" strokeWidth={2.5} />
                </span>
              )}
              <Illustration name={masa} size={64} />
              <span className="mt-2.5 text-lg font-semibold leading-7 text-ink">{titulo}</span>
              <span className="mt-2.5 text-sm text-muted">{descripcion}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
