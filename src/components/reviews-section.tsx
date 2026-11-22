import { ArrowUpRight } from "lucide-react";
import { IllustrationSlot } from "@/components/illustration-slot";
import { RatingBadge, Stars } from "@/components/rating-badge";
import { Button } from "@/components/ui/button";
import { exampleBadge } from "@/lib/review-examples";
import { getPlatformCards, getVisibleReviews } from "@/lib/reviews";
import { site } from "@/lib/site-config";

/** Selo discreto que marca todo dado fictício do modo protótipo. */
function PrototypeSeal() {
  return <span className="prototype-seal">{exampleBadge}</span>;
}

type Props = {
  /** home: com título e subtítulo; page: o título (h1) vem da página. */
  variant: "home" | "page";
};

/** Avaliações: cards por plataforma, temas do Google, comentários e "Onde estamos" compacto. */
export function ReviewsSection({ variant }: Props) {
  const t = site.reviewsText;
  const cards = getPlatformCards();
  const reviews = getVisibleReviews();
  return (
    <div className="band band-plain">
      <section id="avaliacoes" className="section reviews" aria-labelledby="reviews-title">
        <IllustrationSlot name="reviews" />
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
              <h3>{card.name}</h3>
              {card.entry && <RatingBadge entry={card.entry} link={false} />}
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

        {site.reviewThemes.length > 0 && (
          <div className="review-themes">
            <p className="themes-caption">{t.themesCaption}</p>
            <ul className="theme-chips">
              {site.reviewThemes.map((theme) => (
                <li key={theme.label}>
                  {theme.label} <span>({theme.count})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {reviews.length > 0 && (
          <ul className="review-grid" aria-label="Comentários de clientes">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="review-card"
                data-prototype={review.example ? "true" : undefined}
              >
                <div className="review-head">
                  <span className="platform-tag">{t.platforms[review.platform]}</span>
                  <span role="img" aria-label={`Nota ${review.rating} de 5`}>
                    <Stars rating={review.rating} />
                  </span>
                </div>
                <blockquote>
                  <p>{review.text}</p>
                </blockquote>
                <p className="review-meta">
                  {review.author}
                  {review.date ? ` · ${review.date}` : ""}
                </p>
                {review.url && (
                  <a
                    className="review-link"
                    href={review.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver avaliação
                  </a>
                )}
                {review.example && <PrototypeSeal />}
              </li>
            ))}
          </ul>
        )}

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
