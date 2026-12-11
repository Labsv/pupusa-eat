"use client";

import { useId, type ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { InfoIcon } from "@/components/ui/icons";
import { Illustration, type IllustrationName } from "@/components/ui/illustration";
import { MultiSelect } from "@/components/ui/multi-select";
import { Switch } from "@/components/ui/switch";

export type Caracteristicas = {
  petFriendly: boolean;
  familyFriendly: boolean;
  vegetariano: boolean;
  alcohol: boolean;
  parqueo: boolean;
  sillaRuedas: boolean;
  reservas: boolean;
  delivery: boolean;
  deliveryServicios: string[];
  postres: boolean;
  postresLista: string[];
};

export const CARACTERISTICAS_INICIALES: Caracteristicas = {
  petFriendly: true,
  familyFriendly: true,
  vegetariano: false,
  alcohol: false,
  parqueo: true,
  sillaRuedas: true,
  reservas: true,
  delivery: true,
  deliveryServicios: ["Delivery propio", "Uber Eats", "PedidosYa"],
  postres: true,
  postresLista: ["Quesadillas", "Empanadas de plátano", "Ayote en miel", "Nuegados de yuca"],
};

type Interruptor = {
  [K in keyof Caracteristicas]: Caracteristicas[K] extends boolean ? K : never;
}[keyof Caracteristicas];

const FILAS: { clave: Interruptor; ilustracion: IllustrationName; titulo: string; descripcion: string }[] = [
  { clave: "petFriendly", ilustracion: "pet-friendly", titulo: "Pet friendly", descripcion: "Se permiten mascotas en el local" },
  { clave: "familyFriendly", ilustracion: "family-friendly", titulo: "Family friendly", descripcion: "Ambiente apto para niños y familias" },
  { clave: "vegetariano", ilustracion: "vegan", titulo: "Opciones vegetarianas", descripcion: "Ofreces pupusas o platos sin carne" },
  { clave: "alcohol", ilustracion: "sin-alcohol", titulo: "Bebidas alcohólicas", descripcion: "¿Vendes cerveza u otras bebidas con alcohol?" },
  { clave: "parqueo", ilustracion: "parqueo", titulo: "Parqueo", descripcion: "Tienes espacio para estacionar" },
  { clave: "sillaRuedas", ilustracion: "silla-ruedas", titulo: "Accesible en silla de ruedas", descripcion: "Entrada y espacio aptos para personas en silla de ruedas" },
  { clave: "reservas", ilustracion: "reservas", titulo: "¿Ofreces reservaciones?", descripcion: "Los clientes pueden apartar mesa por WhatsApp o teléfono" },
  { clave: "delivery", ilustracion: "delivery", titulo: "Entrega a domicilio", descripcion: "Llevas pedidos hasta la casa de tus clientes" },
  { clave: "postres", ilustracion: "postres", titulo: "¿Vendes postres?", descripcion: "Dulces típicos para después de las pupusas" },
];

const opciones = (valores: string[]) => valores.map((v) => ({ value: v, label: v }));

const SERVICIOS = opciones(["Delivery propio", "Uber Eats", "PedidosYa"]);
const POSTRES = opciones([
  "Quesadillas",
  "Empanadas de plátano",
  "Ayote en miel",
  "Nuegados de yuca",
  "Plátanos en gloria",
  "Atol de elote",
  "Canoas de plátano",
]);

export function CaracteristicasCard({
  value,
  onChange,
}: {
  value: Caracteristicas;
  onChange: (v: Caracteristicas) => void;
}) {
  const serviciosId = useId();
  const postresId = useId();

  const subcampos: Partial<Record<Interruptor, ReactNode>> = {
    delivery: value.delivery && (
      <>
        <label htmlFor={serviciosId} className="text-sm font-medium text-ink">
          ¿Con qué servicio entregas?
        </label>
        <MultiSelect
          id={serviciosId}
          name="delivery_servicios"
          allowCustom
          options={SERVICIOS}
          value={value.deliveryServicios}
          onChange={(deliveryServicios) => onChange({ ...value, deliveryServicios })}
          placeholder="Otro…"
        />
        <p className="mt-0.5 text-sm text-muted">
          Puedes elegir varios. Si eliges “Otro”, escribe el nombre del servicio.
        </p>
      </>
    ),
    postres: value.postres && (
      <>
        <label htmlFor={postresId} className="text-sm font-medium text-ink">
          ¿Qué postres vendes?
        </label>
        <MultiSelect
          id={postresId}
          name="postres_lista"
          options={POSTRES}
          value={value.postresLista}
          onChange={(postresLista) => onChange({ ...value, postresLista })}
          placeholder="Agregar…"
        />
        <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
          <InfoIcon className="shrink-0" />
          Las opciones vienen del catálogo “Alimentos”. Si falta un postre, pídelo al equipo de pupusa.eat.
        </p>
      </>
    ),
  };

  return (
    <Card>
      <CardHeader
        title="Características del lugar"
        description="Actívalas si aplican. Se muestran como íconos en tu ficha y sirven de filtro en el directorio."
      />
      <ul className="flex flex-col gap-5">
        {FILAS.map(({ clave, ...fila }) => (
          <Fila
            key={clave}
            {...fila}
            checked={value[clave]}
            onCheckedChange={() => onChange({ ...value, [clave]: !value[clave] })}
          >
            {subcampos[clave]}
          </Fila>
        ))}
      </ul>
    </Card>
  );
}

function Fila({
  ilustracion,
  titulo,
  descripcion,
  checked,
  onCheckedChange,
  children,
}: {
  ilustracion: IllustrationName;
  titulo: string;
  descripcion: string;
  checked: boolean;
  onCheckedChange: () => void;
  children?: ReactNode;
}) {
  const id = useId();

  return (
    <li className="rounded-lg border border-muted bg-background px-4 py-[15px]">
      <div className="flex items-center gap-4">
        <Illustration name={ilustracion} size={48} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p id={`${id}-titulo`} className="text-sm font-semibold text-ink">
            {titulo}
          </p>
          <p id={`${id}-descripcion`} className="mt-0.5 text-sm text-muted">
            {descripcion}
          </p>
        </div>
        <Switch
          checked={checked}
          onCheckedChange={onCheckedChange}
          aria-labelledby={`${id}-titulo`}
          aria-describedby={`${id}-descripcion`}
        />
      </div>
      {children && <div className="mt-4 flex flex-col gap-1.5 sm:pl-16">{children}</div>}
    </li>
  );
}
