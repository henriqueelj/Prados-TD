/**
 * Códigos do programa de fidelidade (DEMONSTRAÇÃO).
 *
 * Formato: PRD-XXXX-XXXX (compra) e VCH-XXXX-XXXX (voucher). São 8 símbolos de 5 bits num alfabeto sem
 * caracteres ambíguos (sem 0/O e 1/I): 7 símbolos de dados (35 bits) + 1 dígito verificador.
 *  - Compra: 12 bits de pontos + 23 bits de nonce aleatório.
 *  - Voucher: 7 bits com o índice do brinde em site.products + 28 bits de nonce.
 *
 * Segurança apenas SIMBÓLICA: o verificador só detecta digitação errada e adulteração casual. Qualquer
 * pessoa que leia este arquivo consegue fabricar códigos válidos. Em produção, o servidor assinaria e
 * guardaria cada código.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 símbolos
const SYMBOLS = 7;
const NONCE_PURCHASE_BITS = 23n;
const NONCE_VOUCHER_BITS = 28n;
export const MAX_PURCHASE_POINTS = 4095;
export const MAX_VOUCHER_INDEX = 127;

export type CodeKind = "purchase" | "voucher";
const PREFIX: Record<CodeKind, string> = { purchase: "PRD", voucher: "VCH" };

export type Random = (bits: number) => number;

/** Número aleatório de até 28 bits (usa crypto quando existe). */
export const defaultRandom: Random = (bits) => {
  const max = 2 ** bits;
  const c = globalThis.crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0]! % max;
  return Math.floor(Math.random() * max);
};

function checkSymbol(data: bigint): number {
  let acc = 11;
  for (let i = 0; i < SYMBOLS; i++) {
    const symbol = Number((data >> BigInt(5 * i)) & 31n);
    acc = (acc * 7 + symbol + i + 3) % 32;
  }
  return acc;
}

function encode(kind: CodeKind, data: bigint): string {
  let body = "";
  for (let i = SYMBOLS - 1; i >= 0; i--) body += ALPHABET[Number((data >> BigInt(5 * i)) & 31n)];
  body += ALPHABET[checkSymbol(data)];
  return `${PREFIX[kind]}-${body.slice(0, 4)}-${body.slice(4)}`;
}

/** Gera um código de compra que carrega os pontos. */
export function generatePurchaseCode(points: number, random: Random = defaultRandom): string {
  if (!Number.isInteger(points) || points < 1 || points > MAX_PURCHASE_POINTS) {
    throw new RangeError(`Pontos fora do intervalo (1 a ${MAX_PURCHASE_POINTS}).`);
  }
  const nonce = BigInt(random(Number(NONCE_PURCHASE_BITS)));
  return encode("purchase", (BigInt(points) << NONCE_PURCHASE_BITS) | nonce);
}

/** Gera um voucher que carrega o índice do brinde em site.products. */
export function generateVoucherCode(productIndex: number, random: Random = defaultRandom): string {
  if (!Number.isInteger(productIndex) || productIndex < 0 || productIndex > MAX_VOUCHER_INDEX) {
    throw new RangeError("Índice de brinde inválido.");
  }
  const nonce = BigInt(random(Number(NONCE_VOUCHER_BITS)));
  return encode("voucher", (BigInt(productIndex) << NONCE_VOUCHER_BITS) | nonce);
}

export type ReadCode =
  | { ok: true; kind: "purchase"; code: string; points: number }
  | { ok: true; kind: "voucher"; code: string; productIndex: number }
  | { ok: false; reason: "format" | "checksum" };

/** Normaliza o que a pessoa digitou: maiúsculas, sem espaços, com ou sem hífens. */
export function normalizeCode(input: string): string {
  const clean = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (clean.length !== 11) return input.trim().toUpperCase();
  return `${clean.slice(0, 3)}-${clean.slice(3, 7)}-${clean.slice(7)}`;
}

/** Lê e valida um código (compra ou voucher). */
export function readCode(input: string): ReadCode {
  const normalized = normalizeCode(input);
  const match = /^(PRD|VCH)-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(normalized);
  if (!match) return { ok: false, reason: "format" };
  const symbols = match[2]! + match[3]!;
  let data = 0n;
  for (let i = 0; i < SYMBOLS; i++) {
    const value = ALPHABET.indexOf(symbols[i]!);
    if (value < 0) return { ok: false, reason: "format" };
    data = (data << 5n) | BigInt(value);
  }
  const check = ALPHABET.indexOf(symbols[SYMBOLS]!);
  if (check < 0) return { ok: false, reason: "format" };
  if (check !== checkSymbol(data)) return { ok: false, reason: "checksum" };
  if (match[1] === "PRD") {
    const points = Number(data >> NONCE_PURCHASE_BITS);
    if (points < 1) return { ok: false, reason: "checksum" };
    return { ok: true, kind: "purchase", code: normalized, points };
  }
  return {
    ok: true,
    kind: "voucher",
    code: normalized,
    productIndex: Number(data >> NONCE_VOUCHER_BITS),
  };
}
