"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { ClockIcon, ImageIcon, MapPinIcon, PlusIcon } from "@/components/ui/icons";
import { Input, Textarea } from "@/components/ui/input";
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select";

export const TIPOS_LUGAR: MultiSelectOption[] = [
  { value: "pupuseria", label: "Pupusería" },
  { value: "comedor", label: "Comedor" },
];

const FOTOS = [
  "from-emerald-200 to-emerald-800",
  "from-red-300 to-red-900",
  "from-orange-300 to-orange-800",
  "from-amber-200 to-amber-700",
];

const MAX_DESCRIPCION = 300;

function FilaEditable({
  icon,
  titulo,
  detalle,
  accion,
}: {
  icon: ReactNode;
  titulo: string;
  detalle: string;
  accion: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-background px-4 py-3 sm:flex-row sm:items-start">
      <div className="flex flex-1 items-start gap-3">
        <span className="shrink-0 text-ink">{icon}</span>
        <div>
          <p className="text-[15px] leading-6 text-ink">{titulo}</p>
          <p className="mt-0.5 text-sm text-muted">{detalle}</p>
        </div>
      </div>
      {/* TODO: abrir el editor correspondiente */}
      <Button variant="outline" className="sm:shrink-0">
        {accion}
      </Button>
    </div>
  );
}

export function DatosCard({
  nombre,
  onNombreChange,
  tipos,
  onTiposChange,
}: {
  nombre: string;
  onNombreChange: (nombre: string) => void;
  tipos: string[];
  onTiposChange: (tipos: string[]) => void;
}) {
  const [descripcion, setDescripcion] = useState("");

  return (
    <Card>
      <CardHeader title="Datos del negocio" description="Lo que ingresaste al registrarte." />

      <div className="flex flex-col gap-5">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <Field label="Nombre del lugar" htmlFor="nombre">
            <Input
              id="nombre"
              name="nombre"
              value={nombre}
              onChange={(e) => onNombreChange(e.target.value)}
              autoComplete="organization"
              required
            />
          </Field>
          <Field label="Tipo de lugar" htmlFor="tipos">
            <MultiSelect
              id="tipos"
              name="tipos"
              options={TIPOS_LUGAR}
              value={tipos}
              onChange={onTiposChange}
              placeholder="Agregar"
            />
          </Field>
          <Field label="WhatsApp" htmlFor="whatsapp">
            <Input id="whatsapp" name="whatsapp" type="tel" defaultValue="+503 7000 0000" autoComplete="tel" />
          </Field>
          <Field label="Correo electrónico" htmlFor="correo">
            <Input
              id="correo"
              name="correo"
              type="email"
              defaultValue="laesquinita@correo.com"
              autoComplete="email"
            />
          </Field>
        </div>

        <Field
          label="Descripción del lugar (opcional)"
          htmlFor="descripcion"
          hint={`Se muestra en tu ficha. Máximo ${MAX_DESCRIPCION} caracteres · ${descripcion.length}/${MAX_DESCRIPCION}`}
        >
          <Textarea
            id="descripcion"
            name="descripcion"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            maxLength={MAX_DESCRIPCION}
            placeholder="Cuéntale a tus clientes qué hace especial a tu negocio: especialidades, desde cuándo cocinan, qué recomiendas…"
          />
        </Field>

        <FilaEditable
          icon={<MapPinIcon className="size-5" />}
          titulo="Colonia Escalón, San Salvador"
          detalle="Frente al parque, portón verde · 13.7035, -89.2420"
          accion="Cambiar ubicación"
        />
        <FilaEditable
          icon={<ClockIcon className="size-5" />}
          titulo="Lun–Sáb · 4:00 p. m. – 10:00 p. m."
          detalle="Domingo cerrado"
          accion="Editar horario"
        />

        <div role="group" aria-labelledby="fotos-titulo" className="flex flex-col gap-2.5">
          <p id="fotos-titulo" className="text-sm font-medium text-ink">
            Fotos ({FOTOS.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {FOTOS.map((degradado, i) => (
              <div
                key={degradado}
                role="img"
                aria-label={`Foto ${i + 1} del lugar`}
                className={`flex h-18 w-24 items-center justify-center rounded-lg bg-linear-to-br ${degradado}`}
              >
                <ImageIcon className="size-12 text-white/70" strokeWidth={1.5} />
              </div>
            ))}
            {/* TODO: subir fotos a Supabase Storage */}
            <button
              type="button"
              className="flex h-18 w-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-ink/80 text-sm text-slate-600 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <PlusIcon className="size-5 text-slate-500" strokeWidth={1.5} />
              Agregar
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
