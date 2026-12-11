"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CARACTERISTICAS_INICIALES, CaracteristicasCard } from "./caracteristicas-card";
import { DatosCard } from "./datos-card";
import { LogoCard } from "./logo-card";
import { PreviewCard } from "./preview-card";
import { ProfileChecklist } from "./profile-checklist";
import { MASA_INICIAL, TipoMasaCard } from "./tipo-masa-card";

export function EditarForm() {
  const [nombre, setNombre] = useState("Pupusería La Esquinita");
  const [tipos, setTipos] = useState(["pupuseria"]);
  const [caracteristicas, setCaracteristicas] = useState(CARACTERISTICAS_INICIALES);
  const [masa, setMasa] = useState(MASA_INICIAL);

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: server action + Supabase
  }

  return (
    <form onSubmit={guardar} className="mx-auto w-full max-w-[1192px] px-4 pb-12 pt-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold leading-8 text-ink">Modificar mi negocio</h1>
          <p className="mt-1 text-sm text-muted">
            Actualiza tus datos y agrega detalles. Los cambios se publican al guardar.
          </p>
        </div>
        <div className="flex gap-3">
          {/* TODO: enlazar a la ficha pública del negocio */}
          <Button variant="outline">Ver mi ficha</Button>
          <Button type="submit">Guardar cambios</Button>
        </div>
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <LogoCard />
          <DatosCard nombre={nombre} onNombreChange={setNombre} tipos={tipos} onTiposChange={setTipos} />
          <CaracteristicasCard value={caracteristicas} onChange={setCaracteristicas} />
          {tipos.includes("pupuseria") && <TipoMasaCard value={masa} onChange={setMasa} />}

          <div className="flex justify-end gap-3">
            {/* TODO: descartar cambios y volver a los valores guardados */}
            <Button variant="outline">Descartar</Button>
            <Button type="submit">Guardar cambios</Button>
          </div>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <PreviewCard nombre={nombre} tipos={tipos} caracteristicas={caracteristicas} />
          <ProfileChecklist nombre={nombre} tipos={tipos} caracteristicas={caracteristicas} masa={masa} />
        </aside>
      </div>
    </form>
  );
}
