"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { ClockIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";

// TODO(supabase): el resumen sale del horario que el dueño define en "Modificar".
const RESUMEN_HORARIO = "Lun–Sáb · 4:00 p. m. – 10:00 p. m.";

const CIERRES = [
  { value: "none", label: "No aplicar" },
  { value: "30m", label: "30 minutos" },
  { value: "1h", label: "1 hora" },
  { value: "2h", label: "2 horas" },
  { value: "tomorrow", label: "Mañana a la hora de apertura" },
];

function EstadoCard({
  value,
  selected,
  onSelect,
  image,
  title,
  description,
}: {
  value: string;
  selected: boolean;
  onSelect: () => void;
  image: string;
  title: string;
  description: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center rounded-card px-6 py-7 text-center transition-colors",
        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand",
        selected
          ? "border-2 border-ink bg-[#66665a] text-[#f1f0e0]"
          : "border border-ink/70 bg-surface text-ink hover:bg-background",
      )}
    >
      <input
        type="radio"
        name="estado"
        value={value}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      <Image src={image} alt="" width={69} height={96} aria-hidden="true" />
      <span className="mt-3 text-xl font-semibold">{title}</span>
      <span className={cn("mt-3 max-w-68 text-sm", selected ? "text-[#d9d8c8]" : "text-muted")}>
        {description}
      </span>
      <span className="mt-2.5 flex items-center gap-2 text-sm font-medium">
        <span
          aria-hidden="true"
          className="inline-flex size-4 items-center justify-center rounded-full border border-ink bg-white"
        >
          {selected && <span className="size-2 rounded-full bg-ink" />}
        </span>
        {selected ? "Seleccionado" : "Seleccionar"}
      </span>
    </label>
  );
}

export function AbrirCerrarForm() {
  const autoId = useId();
  const cierreId = useId();
  const mensajeId = useId();

  const [abierto, setAbierto] = useState(true);
  const [automatico, setAutomatico] = useState(true);
  const [cierre, setCierre] = useState("none");
  const [vistaPrevia, setVistaPrevia] = useState(false);

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO(supabase): guardar estado, horario automático, cierre temporal y mensaje del negocio.
    // Aún no existe la tabla, así que se avisa en pantalla en vez de simular que se guardó.
    setVistaPrevia(true);
  }

  return (
    <form onSubmit={guardar} className="mt-5">
      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="sr-only">Estado del negocio</legend>
        <EstadoCard
          value="abierto"
          selected={abierto}
          onSelect={() => setAbierto(true)}
          image="/illustrations/candado-abierto.png"
          title="Estoy abierto"
          description="Apareces con la etiqueta “Abierto” en el mapa y el directorio."
        />
        <EstadoCard
          value="cerrado"
          selected={!abierto}
          onSelect={() => setAbierto(false)}
          image="/illustrations/candado-cerrado.png"
          title="Estoy cerrado"
          description="Te mostramos como cerrado hasta que vuelvas a abrir."
        />
      </fieldset>

      <Card className="mt-5">
        <div className="flex items-center gap-4">
          <ClockIcon className="size-5 shrink-0 text-ink" />
          <div className="min-w-0 flex-1">
            <p id={autoId} className="text-sm font-semibold text-ink">
              Abrir y cerrar automáticamente según mi horario
            </p>
            <p className="text-sm text-muted">
              {RESUMEN_HORARIO} Puedes cambiarlo manualmente cuando quieras.
            </p>
          </div>
          <Switch checked={automatico} onCheckedChange={setAutomatico} aria-labelledby={autoId} />
        </div>

        <div className="mt-5 grid gap-4 border-t-2 border-line pt-5 md:grid-cols-2">
          <Field label="Cerrar temporalmente hasta" htmlFor={cierreId}>
            <Select id={cierreId} name="cierre" value={cierre} onChange={(e) => setCierre(e.target.value)}>
              {CIERRES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Mensaje para tus clientes (opcional)"
            htmlFor={mensajeId}
            hint="Se muestra en tu ficha mientras estés cerrado."
          >
            <Input
              id={mensajeId}
              name="mensaje"
              placeholder="Ej. Cerrado por feriado, regresamos el lunes"
            />
          </Field>
        </div>
      </Card>

      <div className="mt-5 flex items-center justify-end gap-4">
        {vistaPrevia && (
          <p role="status" className="text-sm text-muted">
            Vista previa: todavía no se guarda en la base de datos.
          </p>
        )}
        <Button type="submit">Guardar</Button>
      </div>
    </form>
  );
}
