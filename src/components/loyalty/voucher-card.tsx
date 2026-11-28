import { formatNumber } from "@/lib/loyalty/format";
import { giftLabel } from "@/lib/loyalty/rules";
import type { VoucherRecord } from "@/lib/loyalty/ledger";
import { site } from "@/lib/site-config";
import { absoluteLink } from "@/lib/loyalty/links";
import { QrCode } from "./qr-code";

/** Voucher de resgate: brinde, código e QR. */
export function VoucherCard({ voucher, used = false }: { voucher: VoucherRecord; used?: boolean }) {
  const product = site.products.find((p) => p.id === voucher.productId);
  return (
    <article
      className={used ? "loyalty-voucher is-used" : "loyalty-voucher"}
      aria-label="Voucher de resgate"
    >
      <div className="voucher-info">
        <p className="eyebrow">VOUCHER</p>
        <h3>{product ? giftLabel(product) : "Brinde"}</h3>
        <p className="voucher-code">{voucher.code}</p>
        <p className="voucher-note">
          {used ? "Voucher já utilizado." : "Mostre no balcão."} Custo: {formatNumber(voucher.cost)}{" "}
          pontos.
        </p>
      </div>
      <QrCode
        value={absoluteLink(`/fidelidade/balcao?v=${voucher.code}`)}
        label={`QR code do voucher ${voucher.code}, para validar no balcão`}
      />
    </article>
  );
}
