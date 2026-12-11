"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { StoreIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export function LogoCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl);
    },
    [logoUrl],
  );

  function elegir(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    setLogoUrl(archivo ? URL.createObjectURL(archivo) : null);
  }

  function quitar() {
    if (inputRef.current) inputRef.current.value = "";
    setLogoUrl(null);
  }

  return (
    <Card>
      <CardHeader
        title="Logo del negocio"
        description="Si tienes logo, súbelo para que tus clientes reconozcan tu negocio en el mapa y en tu ficha."
        aside={
          <Badge variant="neutral" className="shrink-0 border-ink! bg-[#e4e7d8]!">
            Opcional
          </Badge>
        }
      />

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div
          className={cn(
            "flex size-24 shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[#e4e7d8] text-ink/80",
            !logoUrl && "border border-dashed border-ink/80",
          )}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="Vista previa del logo" className="size-full object-cover" />
          ) : (
            <>
              <StoreIcon className="size-7 text-ink" />
              <span className="text-xs">Tu logo</span>
            </>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => inputRef.current?.click()}>
              Subir logo
            </Button>
            <Button variant="ghost" onClick={quitar}>
              Quitar
            </Button>
          </div>
          <p className="text-sm text-muted">
            PNG o JPG cuadrado, mínimo 400 × 400 px y hasta 2 MB. Si no subes logo, usaremos la primera foto del
            lugar.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          name="logo"
          accept="image/png,image/jpeg"
          onChange={elegir}
          className="hidden"
        />
      </div>
    </Card>
  );
}
