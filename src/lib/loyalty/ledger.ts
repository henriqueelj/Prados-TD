import type { Product } from "@/lib/site-config";
import { site } from "@/lib/site-config";
import { generateVoucherCode, readCode, defaultRandom, type Random } from "./codes";
import { rewardCost } from "./rules";

/** Movimentos do cartão (ledger). Funções puras: recebem o estado e devolvem um novo estado. */

export type Entry = {
  id: string;
  type: "purchase" | "redeem";
  /** Positivo na compra, negativo no resgate. */
  points: number;
  code: string;
  /** ISO 8601. */
  at: string;
  /** Movimento do cliente de exemplo (rotulado como exemplo na tela). */
  example?: boolean;
};

export type VoucherRecord = { code: string; productId: string; cost: number; at: string };

export type LoyaltyState = {
  v: 1;
  entries: Entry[];
  /** Códigos de compra já usados neste aparelho. */
  usedCodes: string[];
  vouchers: VoucherRecord[];
  /** Vouchers já validados no balcão deste aparelho. */
  validatedVouchers: string[];
};

export const emptyState = (): LoyaltyState => ({
  v: 1,
  entries: [],
  usedCodes: [],
  vouchers: [],
  validatedVouchers: [],
});

export const balanceOf = (state: LoyaltyState): number =>
  state.entries.reduce((sum, entry) => sum + entry.points, 0);

const entryId = (at: string, n: number) => `${at}#${n}`;

export type ApplyResult =
  | { ok: true; points: number; code: string }
  | { ok: false; reason: "invalid" | "wrong-kind" | "used" };

/** Adiciona os pontos de um código de compra; rejeita inválido, voucher e código repetido. */
export function applyPurchaseCode(
  state: LoyaltyState,
  input: string,
  now: Date = new Date(),
): { state: LoyaltyState; result: ApplyResult } {
  const read = readCode(input);
  if (!read.ok) return { state, result: { ok: false, reason: "invalid" } };
  if (read.kind !== "purchase") return { state, result: { ok: false, reason: "wrong-kind" } };
  if (state.usedCodes.includes(read.code)) return { state, result: { ok: false, reason: "used" } };
  const at = now.toISOString();
  const entry: Entry = {
    id: entryId(at, state.entries.length),
    type: "purchase",
    points: read.points,
    code: read.code,
    at,
  };
  return {
    state: {
      ...state,
      entries: [entry, ...state.entries],
      usedCodes: [...state.usedCodes, read.code],
    },
    result: { ok: true, points: read.points, code: read.code },
  };
}

export type RedeemResult =
  | { ok: true; voucher: VoucherRecord }
  | { ok: false; reason: "insufficient"; missing: number }
  | { ok: false; reason: "no-gift" };

/** Resgata um brinde: debita o saldo e gera o voucher. */
export function redeem(
  state: LoyaltyState,
  product: Product,
  now: Date = new Date(),
  random: Random = defaultRandom,
  products: readonly Product[] = site.products,
): { state: LoyaltyState; result: RedeemResult } {
  const index = products.findIndex((p) => p.id === product.id);
  if (index < 0 || !(product.price > 0)) return { state, result: { ok: false, reason: "no-gift" } };
  const cost = rewardCost(product);
  const balance = balanceOf(state);
  if (balance < cost) {
    return { state, result: { ok: false, reason: "insufficient", missing: cost - balance } };
  }
  const at = now.toISOString();
  const code = generateVoucherCode(index, random);
  const voucher: VoucherRecord = { code, productId: product.id, cost, at };
  const entry: Entry = {
    id: entryId(at, state.entries.length),
    type: "redeem",
    points: -cost,
    code,
    at,
  };
  return {
    state: { ...state, entries: [entry, ...state.entries], vouchers: [voucher, ...state.vouchers] },
    result: { ok: true, voucher },
  };
}

export type ValidateResult =
  | { ok: true; product: Product; code: string }
  | { ok: false; reason: "invalid" | "wrong-kind" | "unknown-gift" | "used" };

/** Balcão: valida um voucher (verificador), mostra o brinde e marca como usado neste aparelho. */
export function validateVoucher(
  state: LoyaltyState,
  input: string,
  products: readonly Product[] = site.products,
): { state: LoyaltyState; result: ValidateResult } {
  const read = readCode(input);
  if (!read.ok) return { state, result: { ok: false, reason: "invalid" } };
  if (read.kind !== "voucher") return { state, result: { ok: false, reason: "wrong-kind" } };
  const product = products[read.productIndex];
  if (!product || !(product.price > 0)) {
    return { state, result: { ok: false, reason: "unknown-gift" } };
  }
  if (state.validatedVouchers.includes(read.code))
    return { state, result: { ok: false, reason: "used" } };
  return {
    state: { ...state, validatedVouchers: [...state.validatedVouchers, read.code] },
    result: { ok: true, product, code: read.code },
  };
}

/** Cliente de exemplo (rotulado como exemplo): 540 pontos com movimentos recentes. */
export function loadExample(state: LoyaltyState, now: Date = new Date()): LoyaltyState {
  const day = 24 * 60 * 60 * 1000;
  const sample = [
    { points: 180, daysAgo: 12, code: "EXEMPLO-1" },
    { points: 95, daysAgo: 8, code: "EXEMPLO-2" },
    { points: 150, daysAgo: 4, code: "EXEMPLO-3" },
    { points: 115, daysAgo: 1, code: "EXEMPLO-4" },
  ];
  const entries: Entry[] = sample
    .map(({ points, daysAgo, code }, n) => {
      const at = new Date(now.getTime() - daysAgo * day).toISOString();
      return { id: entryId(at, n), type: "purchase" as const, points, code, at, example: true };
    })
    .reverse();
  return { ...emptyState(), entries };
}
