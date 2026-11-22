const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 8.75 -> "R$ 8,75" (o espaço entre R$ e o valor é um espaço sem quebra). */
export function formatPrice(value: number): string {
  return brl.format(value);
}
