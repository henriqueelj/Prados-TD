import { site } from "@/lib/site-config";

/** Link do WhatsApp (wa.me) com o texto já preenchido. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Limpa o parâmetro `?o=` (origem do parceiro) vindo da URL. */
export function cleanOrigin(value: unknown): string {
  if (typeof value !== "string") return "";

  const printable = Array.from(value, (ch) => {
    const code = ch.charCodeAt(0);
    return code < 32 || code === 127 ? " " : ch;
  }).join("");

  return printable.replace(/\s+/g, " ").trim().slice(0, 60);
}

/** Mensagem da rota /p; inclui a origem quando existir. */
export function partnerMessage(origin?: string): string {
  const o = cleanOrigin(origin);
  if (!o) return site.messages.partner;
  return `${site.messages.partner} Vim pelo cartão do parceiro: ${o}.`;
}

/** Mensagem do botão "Falar no WhatsApp" de um card de produto. */
export function productMessage(productName: string): string {
  return `Olá, Prados! Quero saber mais sobre o suco de ${productName.toLowerCase()}.`;
}
