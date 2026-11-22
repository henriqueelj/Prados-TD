import { describe, it, expect } from "vitest";
import { site } from "@/lib/site-config";
import { cleanOrigin, partnerMessage, whatsappLink } from "@/lib/whatsapp";

describe("WhatsApp", () => {
  it("aponta para o número da Prados com o texto codificado", () => {
    const url = new URL(whatsappLink("Olá, Prados! Quero degustação"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/556291064401");
    expect(url.searchParams.get("text")).toBe("Olá, Prados! Quero degustação");
  });

  it("não usa mais a mensagem genérica de pedido de suco", () => {
    const all = Object.values(site.messages).join(" ");
    expect(all).not.toMatch(/pedir um suco/i);
  });

  it("cada mensagem de CTA é diferente (degustação, catálogo, contato)", () => {
    const { tasting, catalog, contact } = site.messages;
    expect(new Set([tasting, catalog, contact]).size).toBe(3);
    expect(tasting).toMatch(/degusta/i);
    expect(catalog).toMatch(/cat[áa]logo/i);
  });

  it("inclui a origem do parceiro na mensagem quando existir", () => {
    expect(partnerMessage("Bar do Zé")).toContain("Bar do Zé");
    expect(partnerMessage()).toBe(site.messages.partner);
    expect(partnerMessage("   ")).toBe(site.messages.partner);
  });

  it("limpa e limita o parâmetro de origem", () => {
    expect(cleanOrigin("  Bar \n do   Zé ")).toBe("Bar do Zé");
    expect(cleanOrigin("a".repeat(200))).toHaveLength(60);
    expect(cleanOrigin(42)).toBe("");
    expect(cleanOrigin(undefined)).toBe("");
  });
});
