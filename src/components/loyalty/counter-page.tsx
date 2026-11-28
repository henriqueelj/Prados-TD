import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageShell } from "@/components/page-shell";
import { formatPrice } from "@/lib/format";
import { generatePurchaseCode, MAX_PURCHASE_POINTS } from "@/lib/loyalty/codes";
import { loadExample, validateVoucher } from "@/lib/loyalty/ledger";
import { pointsLabel } from "@/lib/loyalty/format";
import { giftLabel, pointsForSale, saleTotalCents } from "@/lib/loyalty/rules";
import { counterSession } from "@/lib/loyalty/storage";
import { site } from "@/lib/site-config";
import { CodeForm } from "./code-form";
import { Notice, type NoticeData } from "./notice";
import { absoluteLink } from "@/lib/loyalty/links";
import { QrCode } from "./qr-code";
import { linesOf, type Cart } from "@/lib/loyalty/cart";
import { SaleBuilder } from "./sale-builder";
import { Ticket, type IssuedSale } from "./ticket";
import { useLoyalty } from "./use-loyalty";
import "./loyalty.css";

const notice = (tone: NoticeData["tone"], text: string): NoticeData => ({
  tone,
  text,
  key: Date.now() + Math.random(),
});

function PinGate({ onOpen }: { onOpen: () => void }) {
  const id = useId();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  return (
    <form
      className="loyalty-block loyalty-pin"
      onSubmit={(event) => {
        event.preventDefault();
        if (pin === site.loyalty.pin) {
          counterSession.open();
          onOpen();
        } else {
          setError(true);
        }
      }}
    >
      <Label htmlFor={id}>PIN do balcão</Label>
      <Input
        id={id}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        value={pin}
        onChange={(event) => {
          setPin(event.target.value);
          setError(false);
        }}
        aria-invalid={error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="loyalty-input"
      />
      <p className="loyalty-hint">Apenas demonstração: o PIN não oferece segurança real.</p>
      <div role="alert">
        {error && (
          <p id={`${id}-error`} className="loyalty-notice loyalty-notice-error">
            PIN incorreto.
          </p>
        )}
      </div>
      <Button type="submit" variant="prados" size="pill">
        Entrar
      </Button>
    </form>
  );
}

function NewSale() {
  const [cart, setCart] = useState<Cart>({});
  const [issued, setIssued] = useState<IssuedSale | null>(null);
  const [msg, setMsg] = useState<NoticeData | null>(null);
  const lines = linesOf(cart);
  const total = saleTotalCents(lines) / 100;
  const points = pointsForSale(lines);
  const generate = () => {
    if (points < 1) return setMsg(notice("error", "Escolha ao menos um produto (mínimo 1 ponto)."));
    if (points > MAX_PURCHASE_POINTS) {
      return setMsg(
        notice("error", `Esta venda passa de ${MAX_PURCHASE_POINTS} pontos. Divida em duas.`),
      );
    }
    setIssued({ code: generatePurchaseCode(points), lines, points, at: new Date().toISOString() });
    setMsg(notice("ok", "Código gerado. Entregue o talão ao cliente."));
  };
  return (
    <section className="loyalty-block" aria-labelledby="sale-title">
      <h2 id="sale-title" className="loyalty-h2">
        Nova venda
      </h2>
      <SaleBuilder cart={cart} onChange={setCart} label="Produtos da venda" />
      <p className="loyalty-sim-result">
        Total <strong>{formatPrice(total)}</strong> · <strong>{pointsLabel(points)}</strong>
      </p>
      <Button type="button" variant="prados" size="pill" onClick={generate}>
        Gerar código
      </Button>
      <Notice notice={msg} />
      {issued && <Ticket sale={issued} />}
    </section>
  );
}

function ValidateVoucher({ initial }: { initial?: string | undefined }) {
  const { store } = useLoyalty();
  const [msg, setMsg] = useState<NoticeData | null>(null);
  const onSubmit = (input: string) => {
    const { state, result } = validateVoucher(store.getState(), input);
    if (result.ok) {
      store.update(() => state);
      setMsg(notice("ok", `Voucher válido: ${giftLabel(result.product)}. Marcado como usado.`));
    } else {
      const text = {
        invalid: "Código inválido. Confira os caracteres e tente de novo.",
        "wrong-kind": "Este código é de uma compra, não de um voucher.",
        "unknown-gift": "Este voucher aponta para um brinde que não existe mais.",
        used: "Este voucher já foi utilizado neste aparelho.",
      }[result.reason];
      setMsg(notice("error", text));
    }
  };
  return (
    <section className="loyalty-block" aria-labelledby="validate-title">
      <h2 id="validate-title" className="loyalty-h2">
        Validar voucher
      </h2>
      <CodeForm
        initial={initial}
        label="Código do voucher"
        action="Validar"
        placeholder="VCH-XXXX-XXXX"
        onSubmit={onSubmit}
      />
      <Notice notice={msg} />
    </section>
  );
}

function DemoPanel() {
  const { store } = useLoyalty();
  const [msg, setMsg] = useState<NoticeData | null>(null);
  const [testCode, setTestCode] = useState<string | null>(null);
  return (
    <section className="loyalty-block loyalty-demo" aria-labelledby="demo-title">
      <h2 id="demo-title" className="loyalty-h2">
        Painel de demonstração
      </h2>
      <div className="loyalty-demo-actions">
        <Button
          type="button"
          variant="outline"
          size="pill"
          className="hero-secondary"
          onClick={() => {
            store.update((state) => loadExample(state));
            setMsg(
              notice(
                "ok",
                "Cliente de exemplo carregado: 540 pontos (movimentos marcados como exemplo).",
              ),
            );
          }}
        >
          Carregar cliente de exemplo
        </Button>
        <Button
          type="button"
          variant="outline"
          size="pill"
          className="hero-secondary"
          onClick={() => {
            setTestCode(generatePurchaseCode(50));
            setMsg(notice("ok", "Código de teste de 50 pontos gerado."));
          }}
        >
          Gerar código de teste
        </Button>
        <Button
          type="button"
          variant="outline"
          size="pill"
          className="hero-secondary"
          onClick={() => {
            store.reset();
            setTestCode(null);
            setMsg(notice("ok", "Demonstração reiniciada: o armazenamento do programa foi limpo."));
          }}
        >
          Reiniciar demonstração
        </Button>
      </div>
      <Notice notice={msg} />
      {testCode && (
        <div className="loyalty-testcode">
          <QrCode
            value={absoluteLink(`/fidelidade?c=${testCode}`)}
            label={`QR code do código de teste ${testCode}`}
          />
          <p className="voucher-code">{testCode}</p>
        </div>
      )}
    </section>
  );
}

/** /fidelidade/balcao: simulação do atendente (nova venda, validar voucher e painel de demonstração). */
export function CounterPage({ voucher }: { voucher?: string | undefined }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(counterSession.isOpen()), []);
  return (
    <PageShell>
      <section className="page-intro loyalty-intro">
        <p className="loyalty-demo-badge">{site.loyalty.copy.demoBadge}</p>
        <p className="eyebrow">BALCÃO</p>
        <h1>Atendimento</h1>
        <p className="lede">Simulação do atendente: gere o código da venda e valide vouchers.</p>
      </section>
      <div className="loyalty-page">
        {open ? (
          <div className="loyalty-main">
            <div className="loyalty-col">
              <NewSale />
            </div>
            <div className="loyalty-col">
              <ValidateVoucher initial={voucher} />
              {site.loyalty.demoMode && <DemoPanel />}
            </div>
          </div>
        ) : (
          <PinGate onOpen={() => setOpen(true)} />
        )}
      </div>
    </PageShell>
  );
}
