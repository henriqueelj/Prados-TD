import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { formatNumber } from "@/lib/loyalty/format";
import { giftLabel, saleTotalCents, type SaleLine } from "@/lib/loyalty/rules";
import { site } from "@/lib/site-config";
import { absoluteLink } from "@/lib/loyalty/links";
import { QrCode } from "./qr-code";

export type IssuedSale = { code: string; lines: SaleLine[]; points: number; at: string };

/** Prévia do talão (cupom monoespaçado). O CSS de impressão imprime só esta área. */
export function Ticket({ sale }: { sale: IssuedSale }) {
  const total = saleTotalCents(sale.lines) / 100;
  const when = new Date(sale.at);
  return (
    <div className="ticket-wrap">
      <div className="loyalty-ticket" role="group" aria-label="Prévia do talão">
        <p className="ticket-title">{site.name.toUpperCase()}</p>
        <p className="ticket-center">{site.addressLine}</p>
        <p className="ticket-center">
          {when.toLocaleDateString("pt-BR")}{" "}
          {when.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
        </p>
        <hr />
        <ul>
          {sale.lines.map(({ product, qty }) => (
            <li key={product.id}>
              <span>
                {qty}x {giftLabel(product)}
              </span>
              <span>{formatPrice(product.price * qty)}</span>
            </li>
          ))}
        </ul>
        <hr />
        <p className="ticket-row">
          <span>TOTAL</span>
          <span>{formatPrice(total)}</span>
        </p>
        <p className="ticket-row">
          <span>PONTOS GANHOS</span>
          <span>{formatNumber(sale.points)}</span>
        </p>
        <hr />
        <QrCode
          value={absoluteLink(`/fidelidade?c=${sale.code}`)}
          label={`QR code que abre o cartão de fidelidade com o código ${sale.code}`}
          className="ticket-qr"
        />
        <p className="ticket-code">{sale.code}</p>
        <p className="ticket-center ticket-small">
          Informe o código em /fidelidade para somar os pontos.
        </p>
        <p className="ticket-center ticket-small">DEMONSTRAÇÃO · sem valor fiscal</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="pill"
        className="hero-secondary no-print"
        onClick={() => window.print()}
      >
        <Printer aria-hidden="true" />
        Imprimir talão
      </Button>
    </div>
  );
}
