import type { Metadata } from "next";
import Link from "next/link";
import { RegistroForm } from "@/components/registro/registro-form";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { ArrowLeftIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Registra tu negocio" };

export default function RegistroPage() {
  return (
    <>
      <div className="hidden md:block">
        <SiteHeader />
      </div>
      <div className="sticky top-0 z-30 flex h-[52px] items-center gap-3 bg-white px-4 shadow-[0_2px_8px_rgb(56_58_43/0.1)] md:hidden">
        <Link
          href="/"
          aria-label="Volver al mapa"
          className="-ml-2 flex size-10 items-center justify-center rounded-md text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <ArrowLeftIcon className="size-5" />
        </Link>
        <span className="text-lg font-semibold text-ink">Registrar mi negocio</span>
      </div>

      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-4 md:px-6 md:pb-16 md:pt-12">
        <Badge>Registro gratuito</Badge>
        <h1 className="mt-2.5 text-2xl font-bold leading-[1.3] text-ink md:mt-3 md:text-3xl md:leading-9">
          Registra tu pupusería o comedor
        </h1>
        <p className="mt-2 text-sm leading-5 text-muted md:mt-3 md:text-base md:leading-7">
          <span className="md:hidden">Sube fotos del lugar para comprobar que es tuyo. Te avisamos cuando sea aprobado.</span>
          <span className="hidden md:inline">
            Completa la información y sube fotos del lugar para comprobar que es tuyo. Revisamos cada solicitud y te
            avisamos por WhatsApp o correo cuando sea aprobada.
          </span>
        </p>
        <div className="mt-4 md:mt-6">
          <RegistroForm />
        </div>
      </main>
    </>
  );
}
