"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { MapPinIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DEPARTAMENTOS } from "@/lib/el-salvador";

const ROAD =
  "M-5 26.6C50 28.6 105 28.5 160 28.5C217 28.5 273 28.3 330 26.3C387 24.3 443 20.3 500 14.1C560 7.6 620 -1.8 680 -5.8";

/** Mapa ilustrativo estático. Se reemplazará por el mapa real de Google. */
function MapPreview() {
  return (
    <div className="relative h-[215px] overflow-hidden rounded-t-lg bg-map-base">
      <svg
        role="img"
        aria-label="Mapa con la ubicación del negocio"
        viewBox="0 0 671 215"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        {[-164, 96, 356, 616].map((x) => (
          <rect key={x} x={x} y={70} width={190} height={110} rx={8} className="fill-map-block" />
        ))}
        <circle cx={226} cy={250} r={70} className="fill-map-park" />
        {[61, 321, 581].map((x) => (
          <rect key={x} x={x} y={0} width={10} height={215} fill="#fff" />
        ))}
        <path d={ROAD} fill="none" stroke="#fff" strokeWidth={21} />
        <path d={ROAD} fill="none" strokeWidth={4} className="stroke-map-road" />
        <g transform="translate(335.5 87)">
          <path
            d="M0 25C-2 19-14 11.9-14 0a14 14 0 0 1 28 0C14 11.9 2 19 0 25Z"
            strokeWidth={3}
            strokeLinejoin="round"
            paintOrder="stroke"
            stroke="#fff"
            className="fill-accent"
          />
          <circle r={6} fill="#fff" />
        </g>
      </svg>
      {/* TODO: abrir selector de mapa (Google Maps) */}
      <Button variant="outline" className="absolute bottom-[7px] left-3">
        Ajustar en el mapa
      </Button>
    </div>
  );
}

export function UbicacionSection() {
  const id = useId();
  const [manual, setManual] = useState(false);
  const [punto] = useState({ lat: 13.7035, lng: -89.242, zona: "Colonia Escalón, San Salvador" });
  const [departamento, setDepartamento] = useState("San Salvador");
  const [distrito, setDistrito] = useState("San Salvador Centro");

  function cambiarDepartamento(nuevo: string) {
    setDepartamento(nuevo);
    setDistrito(DEPARTAMENTOS[nuevo][0]);
  }

  return (
    <Card>
      <CardHeader
        title="Ubicación"
        description="Marca en el mapa dónde está tu negocio para que la gente pueda llegar."
      />

      {!manual && (
        <>
          <MapPreview />
          <p className="mt-[27px] flex items-center gap-2.5 text-sm text-[#334155]">
            <MapPinIcon className="shrink-0 text-ink/80" />
            {punto.zona} · {punto.lat.toFixed(4)}, {punto.lng.toFixed(4)}
          </p>
          <input type="hidden" name="lat" value={punto.lat} />
          <input type="hidden" name="lng" value={punto.lng} />
          <hr className="mt-[22px] border-line" />
        </>
      )}

      <div className={manual ? undefined : "mt-4"}>
        <Checkbox name="direccion_manual" checked={manual} onChange={(e) => setManual(e.target.checked)}>
          Prefiero escribir la dirección manualmente
        </Checkbox>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-x-4">
        <Field label="Departamento" htmlFor={`${id}-departamento`} className="[&>label]:text-ink">
          <Select
            id={`${id}-departamento`}
            name="departamento"
            required
            value={departamento}
            onChange={(e) => cambiarDepartamento(e.target.value)}
            wrapperClassName="mt-1"
          >
            {Object.keys(DEPARTAMENTOS).map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Distrito" htmlFor={`${id}-distrito`} className="[&>label]:text-ink">
          <Select
            id={`${id}-distrito`}
            name="distrito"
            required
            value={distrito}
            onChange={(e) => setDistrito(e.target.value)}
            wrapperClassName="mt-1"
          >
            {DEPARTAMENTOS[departamento].map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Punto de referencia" htmlFor={`${id}-referencia`} className="mt-5">
        <Input
          id={`${id}-referencia`}
          name="punto_referencia"
          placeholder="Frente al parque, portón verde"
        />
      </Field>
    </Card>
  );
}
