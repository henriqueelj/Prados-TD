import { z } from "zod";

function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length > 11 && digits.startsWith("55") ? digits.slice(2) : digits;
}

export const leadSchema = z.object({
  establishment: z
    .string()
    .trim()
    .min(2, "Informe o nome do estabelecimento.")
    .max(80, "Use no máximo 80 caracteres."),
  weeklyVolume: z
    .string()
    .trim()
    .min(1, "Informe o volume semanal aproximado.")
    .max(60, "Use no máximo 60 caracteres."),
  contactName: z
    .string()
    .trim()
    .min(2, "Informe o nome de quem vai falar com a gente.")
    .max(80, "Use no máximo 80 caracteres."),
  phone: z
    .string()
    .trim()
    .min(1, "Informe um telefone para contato.")
    .refine((value) => {
      const digits = phoneDigits(value);
      return digits.length === 10 || digits.length === 11;
    }, "Informe um telefone com DDD, por exemplo (62) 91234-5678."),
});

export type LeadFormValues = z.infer<typeof leadSchema>;

/** Monta o texto que será enviado ao WhatsApp. */
export function buildLeadMessage(values: LeadFormValues): string {
  return [
    "Olá, Prados! Quero solicitar uma degustação.",
    `Estabelecimento: ${values.establishment.trim()}`,
    `Volume semanal aproximado: ${values.weeklyVolume.trim()}`,
    `Contato: ${values.contactName.trim()} — ${values.phone.trim()}`,
  ].join("\n");
}
