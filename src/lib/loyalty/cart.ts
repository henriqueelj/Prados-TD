import { site, type Product } from "@/lib/site-config";
import type { SaleLine } from "./rules";

export type Cart = Record<string, number>;

/** Produtos que podem entrar numa venda: todos os que têm preço. */
export const sellable = (): Product[] => site.products.filter((p) => p.price > 0);

export function linesOf(cart: Cart): SaleLine[] {
  return sellable()
    .map((product) => ({ product, qty: cart[product.id] ?? 0 }))
    .filter((line) => line.qty > 0);
}
