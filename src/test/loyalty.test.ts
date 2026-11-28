import { beforeEach, describe, expect, it } from "vitest";

import {
  generatePurchaseCode,
  generateVoucherCode,
  normalizeCode,
  readCode,
} from "@/lib/loyalty/codes";
import {
  applyPurchaseCode,
  balanceOf,
  emptyState,
  loadExample,
  redeem,
  validateVoucher,
} from "@/lib/loyalty/ledger";
import {
  giftsOf,
  maskCode,
  milestonesOf,
  nextMilestone,
  pointsForProduct,
  pointsForSale,
  rewardCost,
} from "@/lib/loyalty/rules";
import { createPersistence, parseState, STORAGE_KEY } from "@/lib/loyalty/storage";
import { createLoyaltyStore } from "@/lib/loyalty/store";
import { site, type Product } from "@/lib/site-config";

const byId = (id: string): Product => site.products.find((p) => p.id === id)!;
/** Mesmos produtos com um preço de referência (a tabela da reunião), só para provar as regras. */
const priced = (id: string, price: number): Product => ({ ...byId(id), price });
const fixed = (n: number) => () => n;

describe("Regras: pontos e custo de resgate", () => {
  it("tabela de referência (preços da reunião): pontos = piso do preço, resgate = 10 × piso", () => {
    const table: [string, number, number, number][] = [
      ["laranja-300ml", 8.75, 8, 80],
      ["laranja-1l", 20.25, 20, 200],
      ["laranja-2l", 35.1, 35, 350],
      ["laranja-3-2l", 55.35, 55, 550],
      ["laranja-5l", 67.5, 67, 670],
      ["goiaba-1l", 20.25, 20, 200],
      ["caju-1l", 20.25, 20, 200],
    ];
    for (const [id, price, points, cost] of table) {
      expect(pointsForProduct(priced(id, price))).toBe(points);
      expect(rewardCost(priced(id, price))).toBe(cost);
    }
  });

  it("com os preços atuais do site, tudo é derivado de site.products", () => {
    for (const product of site.products) {
      expect(pointsForProduct(product)).toBe(Math.floor(product.price));
      expect(rewardCost(product)).toBe(10 * Math.floor(product.price));
    }
    const table = Object.fromEntries(
      site.products.map((p) => [p.id, [pointsForProduct(p), rewardCost(p)]]),
    );
    expect(table).toEqual({
      "laranja-300ml": [6, 60],
      "laranja-1l": [16, 160],
      "laranja-2l": [27, 270],
      "laranja-3-2l": [41, 410],
      "laranja-5l": [58, 580],
      "goiaba-1l": [16, 160],
      "caju-1l": [16, 160],
    });
  });

  it("pontos por venda = piso do total: 2 × 5 L + 1 × 300 ml (preços da reunião) = R$ 143,75 → 143", () => {
    const lines = [
      { product: priced("laranja-5l", 67.5), qty: 2 },
      { product: priced("laranja-300ml", 8.75), qty: 1 },
    ];
    expect(pointsForSale(lines)).toBe(143);
  });

  it("pontos por venda com os preços atuais: 2 × 5 L + 1 × 300 ml = R$ 123,50 → 123", () => {
    const lines = [
      { product: byId("laranja-5l"), qty: 2 },
      { product: byId("laranja-300ml"), qty: 1 },
    ];
    expect(pointsForSale(lines)).toBe(123);
  });

  it("a venda faz o piso do total, não a soma dos pisos", () => {
    const half = priced("laranja-300ml", 0.5);
    expect(pointsForSale([{ product: half, qty: 3 }])).toBe(1); // R$ 1,50 → 1
    expect(pointsForSale([{ product: half, qty: 1 }])).toBe(0);
  });

  it("bônus por tamanho multiplica os pontos (padrão 1)", () => {
    const config = { ...site.loyalty, bonusBySize: { "300 ml": 2 } };
    expect(pointsForProduct(byId("laranja-300ml"), config)).toBe(13);
    expect(pointsForProduct(byId("laranja-1l"), config)).toBe(16);
  });

  it("escada: brindes em ordem de custo, marcos distintos e próximo marco", () => {
    const gifts = giftsOf();
    expect(gifts.map((g) => g.cost)).toEqual([...gifts.map((g) => g.cost)].sort((a, b) => a - b));
    const steps = milestonesOf(gifts);
    expect(steps.map((m) => m.cost)).toEqual([60, 160, 270, 410, 580]);
    expect(steps[1]!.gifts).toHaveLength(3); // laranja, goiaba e caju de 1 L
    const next = nextMilestone(100, steps)!;
    expect(next.milestone.cost).toBe(160);
    expect(next.missing).toBe(60);
    expect(nextMilestone(580, steps)).toBeNull();
  });

  it("mascara o código no histórico", () => {
    expect(maskCode("PRD-AB12-CD34")).toBe("PRD-AB••-••34");
  });
});

describe("Códigos", () => {
  it("compra: formato legível, sem 0/O/1/I, e o payload carrega os pontos", () => {
    const code = generatePurchaseCode(143, fixed(12345));
    expect(code).toMatch(/^PRD-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(code.slice(4)).not.toMatch(/[01IO]/);
    const read = readCode(code);
    expect(read).toMatchObject({ ok: true, kind: "purchase", points: 143, code });
  });

  it("voucher: carrega o índice do brinde", () => {
    const code = generateVoucherCode(3, fixed(99));
    expect(code).toMatch(/^VCH-/);
    expect(readCode(code)).toMatchObject({ ok: true, kind: "voucher", productIndex: 3 });
  });

  it("nonce aleatório: duas vendas iguais geram códigos diferentes", () => {
    expect(generatePurchaseCode(50, fixed(1))).not.toBe(generatePurchaseCode(50, fixed(2)));
  });

  it("detecta adulteração: qualquer símbolo trocado falha no verificador", () => {
    const code = generatePurchaseCode(80, fixed(777));
    const body = code.replace(/-/g, "").slice(3);
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (let i = 0; i < body.length; i++) {
      const other = alphabet[(alphabet.indexOf(body[i]!) + 1) % alphabet.length]!;
      const tampered = `PRD-${(body.slice(0, i) + other + body.slice(i + 1)).replace(/^(.{4})/, "$1-")}`;
      expect(readCode(tampered)).toMatchObject({ ok: false, reason: "checksum" });
    }
  });

  it("rejeita formato errado e aceita minúsculas e sem hífens", () => {
    expect(readCode("nada")).toMatchObject({ ok: false, reason: "format" });
    expect(readCode("PRD-0000-0000")).toMatchObject({ ok: false });
    const code = generatePurchaseCode(10, fixed(5));
    expect(normalizeCode(code.toLowerCase().replace(/-/g, " "))).toBe(code);
    expect(readCode(code.toLowerCase().replace(/-/g, ""))).toMatchObject({ ok: true });
  });

  it("recusa pontos fora do intervalo", () => {
    expect(() => generatePurchaseCode(0)).toThrow(RangeError);
    expect(() => generatePurchaseCode(4096)).toThrow(RangeError);
    expect(() => generateVoucherCode(128)).toThrow(RangeError);
  });
});

describe("Ledger", () => {
  const now = new Date("2026-11-28T12:00:00Z");

  it("adiciona pontos de um código e soma no saldo", () => {
    const code = generatePurchaseCode(123, fixed(1));
    const { state, result } = applyPurchaseCode(emptyState(), code, now);
    expect(result).toEqual({ ok: true, points: 123, code });
    expect(balanceOf(state)).toBe(123);
    expect(state.entries[0]).toMatchObject({ type: "purchase", points: 123, code });
  });

  it("rejeita código repetido e código inválido sem mudar o saldo", () => {
    const code = generatePurchaseCode(50, fixed(2));
    const first = applyPurchaseCode(emptyState(), code, now).state;
    const again = applyPurchaseCode(first, code, now);
    expect(again.result).toEqual({ ok: false, reason: "used" });
    expect(balanceOf(again.state)).toBe(50);
    expect(applyPurchaseCode(first, "PRD-AAAA-AAAA", now).result).toMatchObject({
      ok: false,
      reason: "invalid",
    });
    const voucher = generateVoucherCode(0, fixed(3));
    expect(applyPurchaseCode(first, voucher, now).result).toMatchObject({
      reason: "wrong-kind",
    });
  });

  it("resgata debitando o saldo e gera um voucher que o balcão lê", () => {
    const withPoints = applyPurchaseCode(
      emptyState(),
      generatePurchaseCode(200, fixed(4)),
      now,
    ).state;
    const product = byId("laranja-1l");
    const { state, result } = redeem(withPoints, product, now, fixed(9));
    expect(result.ok).toBe(true);
    expect(balanceOf(state)).toBe(200 - rewardCost(product));
    expect(state.entries[0]).toMatchObject({ type: "redeem", points: -160 });
    if (!result.ok) return;
    expect(readCode(result.voucher.code)).toMatchObject({
      kind: "voucher",
      productIndex: site.products.indexOf(product),
    });
  });

  it("rejeita resgate com saldo insuficiente", () => {
    const poor = applyPurchaseCode(emptyState(), generatePurchaseCode(100, fixed(5)), now).state;
    const { state, result } = redeem(poor, byId("laranja-1l"), now);
    expect(result).toEqual({ ok: false, reason: "insufficient", missing: 60 });
    expect(balanceOf(state)).toBe(100);
  });

  it("balcão valida o voucher uma única vez", () => {
    const rich = applyPurchaseCode(emptyState(), generatePurchaseCode(300, fixed(6)), now).state;
    const red = redeem(rich, byId("laranja-2l"), now, fixed(7));
    if (!red.result.ok) throw new Error("resgate deveria funcionar");
    const code = red.result.voucher.code;
    const first = validateVoucher(red.state, code);
    expect(first.result).toMatchObject({ ok: true });
    if (first.result.ok) expect(first.result.product.id).toBe("laranja-2l");
    expect(validateVoucher(first.state, code).result).toEqual({ ok: false, reason: "used" });
    expect(validateVoucher(first.state, "VCH-AAAA-AAAA").result).toMatchObject({ ok: false });
  });

  it("cliente de exemplo: 540 pontos, rotulado como exemplo", () => {
    const state = loadExample(emptyState(), now);
    expect(balanceOf(state)).toBe(540);
    expect(state.entries.every((e) => e.example)).toBe(true);
  });
});

describe("Storage e store", () => {
  beforeEach(() => localStorage.clear());

  it("usa memória quando o localStorage falha", () => {
    const broken = () => {
      throw new Error("bloqueado");
    };
    const persistence = createPersistence(broken as unknown as () => Storage);
    expect(persistence.available).toBe(false);
    persistence.write("abc");
    expect(persistence.read()).toBe("abc");
    persistence.remove();
    expect(persistence.read()).toBeNull();
  });

  it("persiste no localStorage com chave versionada", () => {
    const persistence = createPersistence();
    expect(persistence.available).toBe(true);
    const store = createLoyaltyStore(persistence);
    const code = generatePurchaseCode(40, fixed(8));
    store.update((s) => applyPurchaseCode(s, code).state);
    expect(STORAGE_KEY).toBe("prados:loyalty:v1");
    expect(parseState(localStorage.getItem(STORAGE_KEY)).entries).toHaveLength(1);
  });

  it("estado salvo inválido volta ao vazio", () => {
    expect(parseState("{quebrado")).toEqual(emptyState());
    expect(parseState(JSON.stringify({ v: 9 }))).toEqual(emptyState());
    expect(parseState(null)).toEqual(emptyState());
  });

  it("avisa os ouvintes, sincroniza entre abas pelo evento storage e reinicia", () => {
    const store = createLoyaltyStore(createPersistence());
    let calls = 0;
    const off = store.subscribe(() => calls++);
    store.update((s) => applyPurchaseCode(s, generatePurchaseCode(10, fixed(1))).state);
    expect(calls).toBe(1);
    // outra aba grava um novo estado
    const other = applyPurchaseCode(emptyState(), generatePurchaseCode(77, fixed(2))).state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(other));
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    expect(balanceOf(store.getState())).toBe(77);
    store.reset();
    expect(balanceOf(store.getState())).toBe(0);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    off();
  });
});
