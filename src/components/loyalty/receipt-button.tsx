import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LoyaltyState } from "@/lib/loyalty/ledger";
import { buildReceiptMessage } from "@/lib/loyalty/format";
import { whatsappLink } from "@/lib/whatsapp";

/** "Receber comprovante": opcional, abre o WhatsApp com saldo e últimos movimentos. */
export function ReceiptButton({ state }: { state: LoyaltyState }) {
  return (
    <section className="loyalty-block" aria-labelledby="receipt-title">
      <h2 id="receipt-title" className="loyalty-h2">
        Receber comprovante
      </h2>
      <p className="loyalty-hint">
        Opcional. Abre o WhatsApp com o seu saldo e os últimos movimentos; só envia se você quiser.
      </p>
      <Button asChild variant="outline" size="pill" className="hero-secondary">
        <a
          href={whatsappLink(buildReceiptMessage(state))}
          target="_blank"
          rel="noopener noreferrer"
        >
          Enviar por WhatsApp
          <ArrowUpRight aria-hidden="true" />
        </a>
      </Button>
    </section>
  );
}
