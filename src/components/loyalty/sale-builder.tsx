import { Minus, Plus } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { sellable, type Cart } from "@/lib/loyalty/cart";
import { giftLabel, pointsForProduct } from "@/lib/loyalty/rules";

/** Escolha de produtos e quantidades (+/−): usada no simulador do cliente e na venda do balcão. */
export function SaleBuilder({
  cart,
  onChange,
  label,
}: {
  cart: Cart;
  onChange: (cart: Cart) => void;
  label: string;
}) {
  const set = (id: string, qty: number) =>
    onChange({ ...cart, [id]: Math.max(0, Math.min(99, qty)) });
  return (
    <ul className="sale-builder" aria-label={label}>
      {sellable().map((product) => {
        const qty = cart[product.id] ?? 0;
        const name = giftLabel(product);
        return (
          <li key={product.id} className={qty > 0 ? "is-active" : undefined}>
            {product.image && (
              <img
                src={product.image.src}
                alt=""
                width={product.image.width}
                height={product.image.height}
                loading="lazy"
              />
            )}
            <span className="sale-name">
              <strong>{name}</strong>
              <small>
                {formatPrice(product.price)} · {pointsForProduct(product)} pts
              </small>
            </span>
            <span className="sale-qty">
              <button
                type="button"
                aria-label={`Diminuir quantidade de ${name}`}
                disabled={qty === 0}
                onClick={() => set(product.id, qty - 1)}
              >
                <Minus aria-hidden="true" />
              </button>
              <output aria-label={`Quantidade de ${name}`}>{qty}</output>
              <button
                type="button"
                aria-label={`Aumentar quantidade de ${name}`}
                onClick={() => set(product.id, qty + 1)}
              >
                <Plus aria-hidden="true" />
              </button>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
