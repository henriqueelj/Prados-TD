import "./loyalty.css";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site-config";

/** Faixa curta da home que leva ao cartão de fidelidade. */
export function LoyaltyStrip() {
  const { enabled, copy } = site.loyalty;
  if (!enabled) return null;
  return (
    <div className="band band-alt">
      <section className="section loyalty-strip reveal" aria-labelledby="loyalty-strip-title">
        <div>
          <h2 id="loyalty-strip-title" className="section-title">
            {copy.strip.title}
          </h2>
          <p className="lede">{copy.strip.text}</p>
        </div>
        <Button asChild variant="prados" size="pill">
          <Link to="/fidelidade">
            {copy.strip.cta}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
