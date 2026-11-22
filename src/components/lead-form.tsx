import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildLeadMessage, leadSchema, type LeadFormValues } from "@/lib/lead-form";
import { whatsappLink } from "@/lib/whatsapp";

type Field = {
  name: keyof LeadFormValues;
  label: string;
  autoComplete: string;
  type?: string;
  hint?: string;
};

const fields: Field[] = [
  { name: "establishment", label: "Nome do estabelecimento", autoComplete: "organization" },
  {
    name: "weeklyVolume",
    label: "Volume semanal aproximado",
    autoComplete: "off",
    hint: "Ex.: 40 litros",
  },
  { name: "contactName", label: "Seu nome", autoComplete: "name" },
  {
    name: "phone",
    label: "Telefone com DDD",
    autoComplete: "tel",
    type: "tel",
    hint: "DDD e número",
  },
];

export function LeadForm() {
  const uid = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: { establishment: "", weeklyVolume: "", contactName: "", phone: "" },
  });

  const onSubmit = (values: LeadFormValues) => {
    const url = whatsappLink(buildLeadMessage(values));
    const opened = window.open(url, "_blank");
    if (!opened) window.location.assign(url);
  };

  return (
    <form className="lead-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {fields.map((field) => {
        const id = `${uid}-${field.name}`;
        const error = errors[field.name]?.message;
        return (
          <div key={field.name} className="lead-field">
            <Label htmlFor={id} className="lead-label">
              {field.label}
            </Label>
            <Input
              id={id}
              type={field.type ?? "text"}
              autoComplete={field.autoComplete}
              placeholder={field.hint}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className="lead-input"
              {...register(field.name)}
            />
            {error && (
              <p id={`${id}-error`} className="lead-error" role="alert">
                {error}
              </p>
            )}
          </div>
        );
      })}
      <Button type="submit" variant="prados" size="pill" className="lead-submit">
        Enviar pelo WhatsApp
        <ArrowUpRight aria-hidden="true" />
      </Button>
    </form>
  );
}
