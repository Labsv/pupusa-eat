import { Card } from "@/components/ui/card";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import type { Caracteristicas } from "./caracteristicas-card";
import type { Masa } from "./tipo-masa-card";

export function ProfileChecklist({
  nombre,
  tipos,
  caracteristicas,
  masa,
}: {
  nombre: string;
  tipos: string[];
  caracteristicas: Caracteristicas;
  masa: Masa[];
}) {
  const pasos = [
    { label: "Datos y ubicación", hecho: nombre.trim() !== "" },
    { label: "Horario", hecho: true },
    { label: "Fotos (4)", hecho: true },
    { label: "Características", hecho: Object.values(caracteristicas).some((v) => v === true) },
    { label: "Tipo de masa", hecho: !tipos.includes("pupuseria") || masa.length > 0 },
    { label: "Menú o precios", hecho: false },
  ];

  return (
    <Card className="p-4!">
      <h2 className="text-[15px] font-semibold text-ink">Completa tu perfil</h2>
      <ul className="mt-2.5 flex flex-col gap-2.5 text-sm">
        {pasos.map(({ label, hecho }) => (
          <li key={label} className="flex items-center gap-1.5">
            {hecho ? (
              <CheckIcon className="size-5 shrink-0 text-success" />
            ) : (
              <PlusIcon className="size-5 shrink-0 text-slate-400" strokeWidth={1.5} />
            )}
            <span className={hecho ? "text-slate-700" : "text-muted"}>
              <span className="sr-only">{hecho ? "Completado: " : "Pendiente: "}</span>
              {label}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
