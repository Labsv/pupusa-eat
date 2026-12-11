import { Card, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DatosSection() {
  return (
    <Card>
      <CardHeader title="Tus datos" description="Solo los usamos para contactarte sobre tu registro." />
      <div className="flex flex-col gap-4 sm:gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" htmlFor="nombre">
            <Input id="nombre" name="nombre" placeholder="María José" autoComplete="given-name" required />
          </Field>
          <Field label="Apellido" htmlFor="apellido">
            <Input id="apellido" name="apellido" placeholder="Hernández" autoComplete="family-name" required />
          </Field>
        </div>
        <Field
          label="Correo o WhatsApp para iniciar sesión"
          htmlFor="contacto-login"
          hint="Te enviaremos un código para entrar, sin contraseña."
        >
          <Input
            id="contacto-login"
            name="contacto_login"
            placeholder="tucorreo@correo.com o +503 7000 0000"
            autoComplete="username"
            required
          />
        </Field>
      </div>
    </Card>
  );
}
