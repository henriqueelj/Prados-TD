import { Gift as GiftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber, pointsLabel } from "@/lib/loyalty/format";
import { giftLabel, giftsOf } from "@/lib/loyalty/rules";
import type { Product } from "@/lib/site-config";

/** Brindes disponíveis; os que não cabem no saldo ficam desabilitados com quantos pontos faltam. */
export function RewardsList({
  balance,
  onRedeem,
}: {
  balance: number;
  onRedeem: (product: Product) => void;
}) {
  return (
    <section className="loyalty-block" aria-labelledby="rewards-title">
      <h2 id="rewards-title" className="loyalty-h2">
        Trocar pontos
      </h2>
      <ul className="loyalty-rewards">
        {giftsOf().map(({ product, cost }) => {
          const missing = cost - balance;
          const name = giftLabel(product);
          return (
            <li key={product.id}>
              {product.image && (
                <img
                  src={product.image.src}
                  alt=""
                  width={product.image.width}
                  height={product.image.height}
                  loading="lazy"
                />
              )}
              <span className="reward-name">
                <strong>{name}</strong>
                <small>{formatNumber(cost)} pontos</small>
              </span>
              <Button
                type="button"
                variant="prados"
                className="reward-button"
                disabled={missing > 0}
                aria-label={
                  missing > 0 ? `${name}: faltam ${pointsLabel(missing)}` : `Resgatar ${name}`
                }
                onClick={() => onRedeem(product)}
              >
                {missing > 0 ? (
                  `Faltam ${formatNumber(missing)}`
                ) : (
                  <>
                    <GiftIcon aria-hidden="true" />
                    Resgatar
                  </>
                )}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
