import { Check } from "lucide-react";
import { formatNumber, pointsLabel } from "@/lib/loyalty/format";
import { giftsOf, milestonesOf, nextMilestone, type Milestone } from "@/lib/loyalty/rules";
import { site } from "@/lib/site-config";

function milestoneLabel(m: Milestone): string {
  const first = m.gifts[0]!.product;
  if (m.gifts.length === 1) return `${first.name} ${first.size}`;
  const flavors = m.gifts.map((g) => g.product.name.replace(/^Suco de /, "")).join(", ");
  return `${first.size}: ${flavors}`;
}

/** Cartão de fidelidade: saldo, progresso até o próximo brinde e escada de marcos. */
export function LoyaltyCard({ balance, pulseKey }: { balance: number; pulseKey: number }) {
  const steps = milestonesOf(giftsOf());
  const next = nextMilestone(balance, steps);
  const ready = steps.length > 0 && balance >= steps[0]!.cost;
  let status: string;
  if (balance === 0) status = "Cartão vazio. Informe um código para começar.";
  else if (!next) status = "Você alcançou todos os brindes.";
  else if (ready) {
    status = `Brinde disponível: você já pode trocar por suco. Faltam ${pointsLabel(next.missing)} para o próximo.`;
  } else status = `Faltam ${pointsLabel(next.missing)} para o primeiro brinde.`;

  return (
    <section className="loyalty-card" aria-labelledby="card-title">
      <header>
        <h2 id="card-title" className="eyebrow">
          SEU CARTÃO
        </h2>
        <img
          className="loyalty-sketch"
          src={site.illustrations.groupLaranja.src}
          alt=""
          aria-hidden="true"
        />
      </header>
      <p className="loyalty-balance" key={pulseKey} data-pulse={pulseKey > 0 ? "" : undefined}>
        <strong>{formatNumber(balance)}</strong>
        <span>{balance === 1 ? "ponto" : "pontos"}</span>
      </p>
      <p className="loyalty-status">{status}</p>
      {next && (
        <div
          className="loyalty-progress"
          role="progressbar"
          aria-label="Progresso até o próximo brinde"
          aria-valuemin={0}
          aria-valuemax={next.milestone.cost}
          aria-valuenow={Math.min(balance, next.milestone.cost)}
        >
          <span style={{ width: `${Math.round(next.progress * 100)}%` }} />
        </div>
      )}
      <ol className="loyalty-ladder" aria-label="Escada de brindes">
        {steps.map((m) => {
          const reached = balance >= m.cost;
          const image = m.gifts[0]!.product.image;
          return (
            <li key={m.cost} className={reached ? "is-reached" : undefined}>
              {image && (
                <img
                  src={image.src}
                  alt=""
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                />
              )}
              <strong>{formatNumber(m.cost)} pts</strong>
              <small>{milestoneLabel(m)}</small>
              {reached && (
                <span className="ladder-check">
                  <Check aria-hidden="true" />
                  <span className="sr-only">Alcançado</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
