"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ContactoSection } from "./contacto-section";
import { DatosSection } from "./datos-section";
import { FotosSection, MIN_PHOTOS } from "./fotos-section";
import { HorarioSection } from "./horario-section";
import { DEFAULT_TIPOS, NegocioSection, type PlaceType } from "./negocio-section";
import { UbicacionSection } from "./ubicacion-section";

export function RegistroForm() {
  const [formValid, setFormValid] = useState(false);
  const [tipos, setTipos] = useState<PlaceType[]>(DEFAULT_TIPOS);
  const [fotos, setFotos] = useState(0);

  const valid = formValid && tipos.length > 0 && fotos >= MIN_PHOTOS;

  const checkForm = (e: FormEvent<HTMLFormElement>) => setFormValid(e.currentTarget.checkValidity());

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: server action + Supabase
  };

  return (
    <form onSubmit={handleSubmit} onChange={checkForm} onInput={checkForm} className="flex flex-col gap-5">
      <DatosSection />
      <NegocioSection onTiposChange={setTipos} />
      <UbicacionSection />
      <ContactoSection />
      <HorarioSection />
      <FotosSection onCountChange={setFotos} />

      <div className="flex flex-col gap-5 md:mt-1 md:flex-row md:items-center md:justify-between">
        <Checkbox name="acepta_terminos" required>
          Acepto los términos y la política de privacidad
        </Checkbox>
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-4 pb-4 pt-3 shadow-[0_-4px_16px_rgb(56_58_43/0.08)] md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:shadow-none">
          {!valid && (
            <p className="mb-2 text-center text-sm text-muted md:hidden">
              Completa los campos obligatorios para continuar.
            </p>
          )}
          <Button type="submit" disabled={!valid} className="w-full md:w-auto">
            Registrarme
          </Button>
        </div>
      </div>
    </form>
  );
}
