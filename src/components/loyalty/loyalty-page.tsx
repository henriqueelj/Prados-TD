import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { applyPurchaseCode, redeem, type VoucherRecord } from "@/lib/loyalty/ledger";
import { pointsLabel } from "@/lib/loyalty/format";
import { giftLabel } from "@/lib/loyalty/rules";
import { site, type Product } from "@/lib/site-config";
import { CodeForm } from "./code-form";
import { HistoryList } from "./history-list";
import { LoyaltyCard } from "./loyalty-card";
import { Notice, type NoticeData } from "./notice";
import { ReceiptButton } from "./receipt-button";
import { RewardsList } from "./rewards-list";
import { Simulator } from "./simulator";
import { useLoyalty } from "./use-loyalty";
import { VoucherCard } from "./voucher-card";
import "./loyalty.css";

const MESSAGES = {
  invalid: "Código inválido. Confira os caracteres e tente de novo.",
  "wrong-kind": "Este código é de um voucher. Entregue-o no balcão.",
  used: "Este código já foi usado neste aparelho.",
} as const;

/** /fidelidade: cartão, código, histórico, troca de pontos, voucher, comprovante e simulador. */
export function LoyaltyPage({ code }: { code?: string | undefined }) {
  const { store, state, balance, persistent } = useLoyalty();
  const navigate = useNavigate();
  const [notice, setNotice] = useState<NoticeData | null>(null);
  const [pulse, setPulse] = useState(0);
  const [fresh, setFresh] = useState<VoucherRecord | null>(null);
  const appliedFromUrl = useRef(false);
  const copy = site.loyalty.copy;

  const say = (tone: NoticeData["tone"], text: string) =>
    setNotice({ tone, text, key: Date.now() + Math.random() });

  const applyCode = (input: string) => {
    const { state: next, result } = applyPurchaseCode(store.getState(), input);
    if (result.ok) {
      store.update(() => next);
      setPulse((n) => n + 1);
      say("ok", `${pointsLabel(result.points)} adicionados ao seu cartão.`);
    } else {
      say("error", MESSAGES[result.reason]);
    }
  };

  // ?c=CÓDIGO (do QR do talão): soma os pontos uma única vez e limpa o endereço.
  useEffect(() => {
    if (!code || appliedFromUrl.current) return;
    appliedFromUrl.current = true;
    applyCode(code);
    void navigate({ to: "/fidelidade", search: {}, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const onRedeem = (product: Product) => {
    const { state: next, result } = redeem(store.getState(), product);
    if (result.ok) {
      store.update(() => next);
      setFresh(result.voucher);
      setPulse((n) => n + 1);
      say("ok", `Brinde resgatado: ${giftLabel(product)}. Mostre o voucher no balcão.`);
    } else if (result.reason === "insufficient") {
      say("error", `Faltam ${pointsLabel(result.missing)} para este brinde.`);
    } else {
      say("error", "Este brinde não está disponível.");
    }
  };

  const vouchers = state.vouchers;
  return (
    <PageShell>
      <section className="page-intro loyalty-intro">
        {site.loyalty.demoMode && <p className="loyalty-demo-badge">{copy.demoBadge}</p>}
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="lede">{copy.subtitle}</p>
      </section>

      <div className="loyalty-page">
        {!persistent && (
          <p className="loyalty-notice loyalty-notice-error" role="alert">
            O armazenamento do navegador está indisponível. Seus pontos ficam só nesta aba e somem
            ao fechá-la.
          </p>
        )}

        <section className="loyalty-how" aria-labelledby="how-title">
          <h2 id="how-title" className="loyalty-h2">
            {copy.howTitle}
          </h2>
          <ol>
            {copy.steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="loyalty-hint">
            {copy.rules} {copy.privacy}
          </p>
        </section>

        <div className="loyalty-main">
          <div className="loyalty-col">
            <LoyaltyCard balance={balance} pulseKey={pulse} />
            <Notice notice={notice} />
            <section className="loyalty-block" aria-labelledby="code-title">
              <h2 id="code-title" className="loyalty-h2">
                Tenho um código
              </h2>
              <CodeForm
                initial={code ?? ""}
                label="Código do talão"
                action="Adicionar pontos"
                onSubmit={applyCode}
              />
            </section>
            <HistoryList entries={state.entries} />
          </div>

          <div className="loyalty-col">
            <RewardsList balance={balance} onRedeem={onRedeem} />
            {fresh && (
              <section className="loyalty-block" aria-labelledby="fresh-title">
                <h2 id="fresh-title" className="loyalty-h2">
                  Seu voucher
                </h2>
                <VoucherCard voucher={fresh} used={state.validatedVouchers.includes(fresh.code)} />
              </section>
            )}
            {vouchers.filter((v) => v.code !== fresh?.code).length > 0 && (
              <section className="loyalty-block" aria-labelledby="vouchers-title">
                <h2 id="vouchers-title" className="loyalty-h2">
                  Meus vouchers
                </h2>
                {vouchers
                  .filter((v) => v.code !== fresh?.code)
                  .map((v) => (
                    <VoucherCard
                      key={v.code}
                      voucher={v}
                      used={state.validatedVouchers.includes(v.code)}
                    />
                  ))}
              </section>
            )}
            <ReceiptButton state={state} />
            <Simulator balance={balance} />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
