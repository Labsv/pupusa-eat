import { Card } from "@/components/ui/card";
import { PageHeader } from "./page-header";

/** Pantalla provisional de las secciones del panel que aún no tienen diseño implementado. */
export function Proximamente({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <Card className="mt-5">
        <p className="text-sm text-muted">Esta sección todavía no está disponible.</p>
      </Card>
    </>
  );
}
