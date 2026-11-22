import { ArrowUpRight } from "lucide-react";
import { PlatformMark } from "@/components/platform-mark";
import { Stars } from "@/components/rating-badge";
import { Button } from "@/components/ui/button";
import { countLabel, formatRating, ratingAriaLabel } from "@/lib/ratings";
import { exampleBadge } from "@/lib/review-examples";
import { getPlatformCards } from "@/lib/reviews";
import { site } from "@/lib/site-config";

/** Selo discreto que marca todo dado fictício do modo protótipo. */
function PrototypeSeal() {
  return <span className="prototype-seal">{exampleBadge}</span>;
}

type Props = {
  /** home: com título e subtítulo; page: o título (h1) vem da página. */
  variant: "home" | "page";
};

/** Avaliações: título, cards-resumo por plataforma e "Onde estamos" compacto. */
export function ReviewsSection({ variant }: Props) {
  const t = site.reviewsText;
  const cards = getPlatformCards();
  return (
    <div className="band band-alt">
      <section id="avaliacoes" className="section reviews" aria-labelledby="reviews-title">
        {variant === "home" ? (
          <>
            <h2 id="reviews-title" className="section-title">
              {t.title}
            </h2>
            <p className="lede">{t.subtitle}</p>
          </>
        ) : (
          <h2 id="reviews-title" className="sr-only">
            Avaliações por plataforma
          </h2>
        )}

        <ul className="platform-cards">
          {cards.map((card) => (
            <li
              key={card.id}
              className="platform-card"
              data-platform={card.id}
              data-prototype={card.example ? "true" : undefined}
            >
              <div className="platform-head">
                <PlatformMark platform={card.id} />
              </div>
              {card.entry ? (
                <div className="platform-score" role="img" aria-label={ratingAriaLabel(card.entry)}>
                  <span className="score-number" aria-hidden="true">
                    {formatRating(card.entry.rating)}
                  </span>
                  <Stars rating={card.entry.rating} />
                  <span className="score-count" aria-hidden="true">
                    {countLabel(card.entry.count)}
                  </span>
                </div>
              ) : (
                <div className="platform-score" />
              )}
              {card.example && <PrototypeSeal />}
              {card.link && (
                <Button
                  asChild
                  variant={card.id === "google" ? "outline" : "prados"}
                  size="sm"
                  className={card.id === "google" ? "product-cta product-cta-quiet" : "product-cta"}
                >
                  <a href={card.link.href} target="_blank" rel="noopener noreferrer">
                    {card.link.label}
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </Button>
              )}
            </li>
          ))}
        </ul>

        <div className="where-compact">
          <h3>{site.addressTitle}</h3>
          <address className="address">{site.addressLine}</address>
          <Button asChild variant="outline" size="pill" className="hero-secondary">
            <a href={site.maps.searchUrl} target="_blank" rel="noopener noreferrer">
              {site.cta.directions}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
