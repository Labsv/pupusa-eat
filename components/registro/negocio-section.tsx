"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";

export type PlaceType = "pupuseria" | "comedor";

export const DEFAULT_TIPOS: PlaceType[] = ["pupuseria"];

const options = [
  { value: "pupuseria", label: "Pupusería" },
  { value: "comedor", label: "Comedor" },
];

export function NegocioSection({ onTiposChange }: { onTiposChange?: (tipos: PlaceType[]) => void }) {
  const [tipos, setTipos] = useState<PlaceType[]>(DEFAULT_TIPOS);

  const handleChange = (value: string[]) => {
    const next = value as PlaceType[];
    setTipos(next);
    onTiposChange?.(next);
  };

  return (
    <Card>
      <CardHeader title="Tu negocio" />
      <div className="flex flex-col gap-4 sm:gap-5">
        <Field label="Nombre del lugar" htmlFor="nombre-lugar">
          <Input id="nombre-lugar" name="nombre_lugar" placeholder="Pupusería La Esquinita" required />
        </Field>
        <Field label="Tipo de lugar" htmlFor="tipo-lugar" hint="Puedes elegir Pupusería, Comedor o ambos.">
          <MultiSelect
            id="tipo-lugar"
            name="tipo"
            options={options}
            value={tipos}
            onChange={handleChange}
            placeholder="Selecciona uno o ambos"
          />
        </Field>
      </div>
    </Card>
  );
}
