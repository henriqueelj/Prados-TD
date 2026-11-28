import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { formatNumber, pointsLabel } from "@/lib/loyalty/format";
import {
  giftLabel,
  giftsOf,
  milestonesOf,
  nextMilestone,
  pointsForSale,
  saleTotalCents,
} from "@/lib/loyalty/rules";
import { linesOf, type Cart } from "@/lib/loyalty/cart";
import { SaleBuilder } from "./sale-builder";

/** "Quanto vale minha compra?": total em R$, pontos e quanto isso representa do próximo brinde. */
export function Simulator({ balance }: { balance: number }) {
  const [cart, setCart] = useState<Cart>({});
  const lines = linesOf(cart);
  const total = saleTotalCents(lines) / 100;
  const points = pointsForSale(lines);
  const target = nextMilestone(balance, milestonesOf(giftsOf()))?.milestone;
  const share = target && points > 0 ? Math.round((points / target.cost) * 100) : 0;
  return (
    <section className="loyalty-block" aria-labelledby="sim-title">
      <h2 id="sim-title" className="loyalty-h2">
        Quanto vale minha compra?
      </h2>
      <SaleBuilder cart={cart} onChange={setCart} label="Produtos do simulador" />
      <p className="loyalty-sim-result" role="status" aria-live="polite">
        {points > 0 ? (
          <>
            <strong>{formatPrice(total)}</strong> geram <strong>{pointsLabel(points)}</strong>
            {target
              ? `, ${formatNumber(share)}% do próximo brinde (${giftLabel(target.gifts[0]!.product)}${target.gifts.length > 1 ? " e outros" : ""}).`
              : "."}
          </>
        ) : (
          "Escolha produtos para ver os pontos."
        )}
      </p>
    </section>
  );
}
