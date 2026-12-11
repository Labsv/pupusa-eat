import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function ContactoSection() {
  return (
    <Card>
      <CardHeader title="Contacto (opcional)" description="Así los clientes podrán hacerte pedidos." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="WhatsApp" htmlFor="whatsapp">
          <Input id="whatsapp" name="whatsapp" type="tel" placeholder="+503 7000 0000" autoComplete="tel" />
        </Field>
        <Field label="Correo electrónico" htmlFor="email-negocio">
          <Input
            id="email-negocio"
            name="email_negocio"
            type="email"
            placeholder="tunegocio@correo.com"
            autoComplete="email"
          />
        </Field>
      </div>
    </Card>
  );
}
