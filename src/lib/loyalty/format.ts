import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site-config";
import type { Entry, LoyaltyState } from "./ledger";
import { balanceOf } from "./ledger";
import { maskCode } from "./rules";

const numberFmt = new Intl.NumberFormat("pt-BR");
const dateFmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

/** 1234 -> "1.234" */
export const formatNumber = (value: number): string => numberFmt.format(value);
/** 60 -> "60 pontos", 1 -> "1 ponto" */
export const pointsLabel = (value: number): string =>
  `${formatNumber(value)} ${Math.abs(value) === 1 ? "ponto" : "pontos"}`;
export const formatDate = (iso: string): string => dateFmt.format(new Date(iso));
export const signedPoints = (entry: Entry): string =>
  `${entry.points > 0 ? "+" : "−"}${formatNumber(Math.abs(entry.points))}`;
export { formatPrice };

/** Texto pré-preenchido do comprovante por WhatsApp: saldo e últimos movimentos. */
export function buildReceiptMessage(state: LoyaltyState): string {
  const text = site.loyalty.whatsapp;
  const recent = state.entries.slice(0, 5);
  const lines = recent.length
    ? recent.map(
        (e) =>
          `- ${formatDate(e.at)}: ${signedPoints(e)} pts (${e.type === "purchase" ? "compra" : "resgate"}, ${maskCode(e.code)})`,
      )
    : [text.empty];
  return [
    text.intro,
    `${text.balance}: ${pointsLabel(balanceOf(state))}`,
    `${text.recent}:`,
    ...lines,
  ].join("\n");
}
