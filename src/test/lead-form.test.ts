import { describe, it, expect } from "vitest";
import { buildLeadMessage, leadSchema } from "@/lib/lead-form";

const valid = {
  establishment: "Restaurante Sabor",
  weeklyVolume: "40 litros",
  contactName: "Maria",
  phone: "(62) 91234-5678",
};

describe("Formulário de degustação", () => {
  it("aceita dados válidos", () => {
    expect(leadSchema.safeParse(valid).success).toBe(true);
  });

  it("aceita telefone com +55", () => {
    expect(leadSchema.safeParse({ ...valid, phone: "+55 62 91234-5678" }).success).toBe(true);
  });

  it("mostra mensagens em português para campos vazios", () => {
    const result = leadSchema.safeParse({
      establishment: "",
      weeklyVolume: "",
      contactName: "",
      phone: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.message);
      expect(messages).toContain("Informe o nome do estabelecimento.");
      expect(messages).toContain("Informe o volume semanal aproximado.");
      expect(messages).toContain("Informe um telefone para contato.");
    }
  });

  it("rejeita telefone curto demais", () => {
    const result = leadSchema.safeParse({ ...valid, phone: "1234" });
    expect(result.success).toBe(false);
  });

  it("monta a mensagem do WhatsApp com todos os campos", () => {
    const message = buildLeadMessage(valid);
    expect(message).toContain("degustação");
    expect(message).toContain("Estabelecimento: Restaurante Sabor");
    expect(message).toContain("Volume semanal aproximado: 40 litros");
    expect(message).toContain("Maria");
    expect(message).toContain("(62) 91234-5678");
  });

  it("não tem campo de consentimento", () => {
    expect(Object.keys(leadSchema.shape)).not.toContain("consent");
  });
});
