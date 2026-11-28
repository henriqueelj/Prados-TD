import { site, type Product } from "@/lib/site-config";

/** Lógica pura (sem React) das regras do programa. Todos os valores vêm de site.products e site.loyalty. */

export type LoyaltyConfig = Pick<
  typeof site.loyalty,
  "pointsPerReal" | "rewardMultiplier" | "bonusBySize"
>;
export type SaleLine = { product: Product; qty: number };
export type Gift = { product: Product; cost: number };
export type Milestone = { cost: number; gifts: Gift[] };

const cents = (value: number) => Math.round(value * 100);

/** Total da venda em centavos (evita erro de ponto flutuante). */
export function saleTotalCents(lines: SaleLine[]): number {
  return lines.reduce((sum, { product, qty }) => sum + cents(product.price) * Math.max(0, qty), 0);
}

/** Pontos de uma venda = piso do valor pago (1 ponto por R$ 1), com bônus opcional por tamanho. */
export function pointsForSale(lines: SaleLine[], config: LoyaltyConfig = site.loyalty): number {
  const weighted = lines.reduce(
    (sum, { product, qty }) =>
      sum + cents(product.price) * Math.max(0, qty) * (config.bonusBySize[product.size] ?? 1),
    0,
  );
  return Math.floor((weighted * config.pointsPerReal) / 100);
}

/** Pontos de uma unidade do produto. */
export function pointsForProduct(product: Product, config: LoyaltyConfig = site.loyalty): number {
  return pointsForSale([{ product, qty: 1 }], config);
}

/** Custo de resgate em pontos = multiplicador × piso do preço (comprar 10 paga o 11º). */
export function rewardCost(product: Product, config: LoyaltyConfig = site.loyalty): number {
  return config.rewardMultiplier * Math.floor(product.price);
}

/** Brindes: todos os produtos com preço, do mais barato ao mais caro. */
export function giftsOf(
  products: readonly Product[] = site.products,
  config: LoyaltyConfig = site.loyalty,
): Gift[] {
  return products
    .filter((product) => product.price > 0)
    .map((product) => ({ product, cost: rewardCost(product, config) }))
    .sort((a, b) => a.cost - b.cost);
}

/** Marcos da escada: um por custo distinto, em ordem crescente. */
export function milestonesOf(gifts: Gift[]): Milestone[] {
  const byCost = new Map<number, Gift[]>();
  for (const gift of gifts) byCost.set(gift.cost, [...(byCost.get(gift.cost) ?? []), gift]);
  return [...byCost.entries()]
    .sort(([a], [b]) => a - b)
    .map(([cost, list]) => ({ cost, gifts: list }));
}

/** Próximo marco ainda não alcançado com o saldo atual (null se já alcançou todos). */
export function nextMilestone(balance: number, milestones: Milestone[]) {
  const next = milestones.find((m) => m.cost > balance);
  if (!next) return null;
  const index = milestones.indexOf(next);
  const base = index === 0 ? 0 : milestones[index - 1]!.cost;
  const progress = Math.min(1, Math.max(0, (balance - base) / (next.cost - base)));
  return { milestone: next, missing: next.cost - balance, progress };
}

/** Rótulo curto de um brinde: "Suco de laranja 300 ml". */
export function giftLabel(product: Product): string {
  return `${product.name} ${product.size}`;
}

/** Mostra só parte do código no histórico: PRD-AB••-••XY. */
export function maskCode(code: string): string {
  const match = /^([A-Z]{3})-(\w{4})-(\w{4})$/.exec(code);
  if (!match) return code.length > 4 ? `${code.slice(0, 2)}••••${code.slice(-2)}` : code;
  return `${match[1]}-${match[2]!.slice(0, 2)}••-••${match[3]!.slice(2)}`;
}
